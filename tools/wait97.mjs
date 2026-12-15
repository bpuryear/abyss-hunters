import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/wait97')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 for(const width of [1280,1024]){
  const height=width===1280?720:600
  const p=await browser.newPage({viewport:{width,height}})
  const name=String(width)
  const raw=await readFile('docs/evidence/core97/wait.txt','utf8')
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.locator('[data-act=nextEvent]:visible').click()
  const slider=p.locator('#reviewTime')
  await slider.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  async function capture(label){
    const data=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const panel=by('panel'),jump=by('waitJump')
      return {time:Number(by('reviewTime').value),text:by('reviewReadout').innerText,
        button:jump?.innerText,log:by('reviewLog').innerText,
        overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
    })
    console.log(name,label,data.time,data.button,data.overflow)
    summary.cases.push({width,label,...data})
    await p.screenshot({path:resolve(out,name+'-'+label+'.png')})
    assert.ok(data.overflow.every(n=>n<=1))
    return data
  }
  const end=await capture('final')
  assert.equal(end.time,1176)
  if(!process.env.BASELINE){
    assert.match(end.button,/Review 3m 07s wait/)
    await p.click('#waitJump')
    const wait=await capture('wait')
    assert.equal(wait.time,978)
    assert.match(wait.text,/Outer reach · Closed/)
    assert.match(wait.log,/16:18 +.*Inside closed Outer reach · 3m 07s/)
    assert.match(wait.log,/18:00 +Convoy clear · Tern holds Outer reach/)
    for(let j=0;j<8&&Number(await slider.inputValue())<1165;j++)await p.click('[data-review=next]')
    const clear=await capture('clear')
    assert.equal(clear.time,1165)
    assert.match(clear.text,/1\/12 s/)
    await p.click('#waitJump')
    assert.equal(Number(await slider.inputValue()),978)
  }
  await p.close()
 }
 assert.deepEqual(summary.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'review.json'),JSON.stringify(summary,null,2)+'\n')
}
