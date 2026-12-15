import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
await mkdir(file("../docs/evidence/core53/"),{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const shot=async name=>{
await p.mouse.move(1,1)
await tick(40)
const ui=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,visibleButtons:[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&(!document.querySelector('dialog[open]')||x.closest('dialog'))).map(x=>x.innerText||x.title)}))
summary.steps.push({name,...ui})
console.log(name,ui.clock,ui.visibleButtons.length)
await p.screenshot({path:file("../docs/evidence/core53/"+name+'.png')})
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('convoy')
const inspect=async(name,chart)=>{
  await shot(name)
  assert.equal(await p.isVisible('#sea'),!chart)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  const selector=chart?'[data-act=pair]':'#watch'
  const label=await p.locator(selector+':visible').innerText()
  summary.steps.at(-1).identity=label
  assert.match(label,chart?/fjord/i:/watching\s+fjord/i)
  assert.equal(await p.innerText('#clock'),summary.steps[0].clock)
  assert.deepEqual(summary.errors,[])
}
await inspect('fjord',false)
await key('v')
await inspect('fjord-chart',true)
await click('brief')
await shot('brief')
assert.match(await p.innerText('#panel'),/Now · Complete the Petrel objective/)
await p.locator('#panel summary').first().focus()
await key('Enter')
assert.ok(await p.isVisible('#panel details[open]'))
await shot('route-help')
await click('close')
await key('v')
await inspect('fjord-return',false)
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(file('../docs/evidence/core53/watch.json'),JSON.stringify(summary,null,2)+'\n')
}
