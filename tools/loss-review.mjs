// BEFORE=1 BUILD=../Abyss-Turn.html OUT=/tmp/loss-before node tools/loss-review.mjs
// OUT=/tmp/loss-after node tools/loss-review.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/loss-review'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
// Resume the storm-preview patrol one second before the hull fails.
const fixture='[103,2,422,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],2815630171]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,runs:[],errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.equal(await p.innerText('#clock'),'07:02 / 120:00')
  await p.keyboard.press('Space')
  const reason=p.locator('#panel[open] #reason')
  await reason.waitFor({state:'visible',timeout:10000})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const state=await reason.evaluate(el=>({
    text:el.innerText,stamp:el.parentElement.querySelector('strong').innerText,
    visible:[...el.getClientRects()].every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
      el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))
  }))
  const shot=viewport.width+'-loss.jpg'
  await p.screenshot({path:out+'/'+shot,quality:85})
  report.runs.push({viewport,...state,shot})
  console.log(viewport.width,state)
  assert.ok(state.visible)
  assert.match(state.stamp,/^Final · 07:03$/i)
  assert.match(state.text,/storm damage/i)
  assert.equal(/descend/i.test(state.text),before)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
