// BUILD=../Abyss-0.204.0.html node tools/replay205.mjs, then node tools/replay205.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'

// Same encoded long patrol for both versions. Drift under manual helm from 00:00.
const fixture='[99,7,7199,[[0,"ocean204-2",0,"manual"],[0,"speed",0]],1375070250]'
const original=decodeBattle(fixture)
assert.equal(encodeBattle(original.state,original.inputs),fixture)
assert.equal(original.state.battle.expiredAt,1320)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.204.0.html')??false
const out=process.env.OUT||'docs/evidence/core205/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1152,height:720}
const report={baseline,viewport,fixture,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  method:'Headless Chromium, real localStorage. Milliseconds from capture-phase click to visible result at animation frame, then one more animation frame. Navigation measured separately to load event end. No virtual clock.',runs:[],errors:[]}

async function check(i){
  const run={}
  report.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  const click=action=>p.click('[data-act='+action+']')
  async function time(action,result,text=''){
    await p.evaluate(({result,text})=>{
      document.addEventListener('click',()=>{
        const start=performance.now()
        function poll(){
          const el=document.querySelector(result)
          if(!el?.getClientRects().length||!el.innerText.includes(text))return requestAnimationFrame(poll)
          const visibleMs=Math.round(performance.now()-start)
          requestAnimationFrame(()=>window.measured={visibleMs,nextFrameMs:Math.round(performance.now()-start)})
        }
        requestAnimationFrame(poll)
      },{capture:true,once:true})
      window.measured=null
    },{result,text})
    await click(action)
    return (await p.waitForFunction(()=>window.measured)).jsonValue()
  }
  async function resume(speed){
    await p.reload()
    await p.waitForSelector('[data-act=continueBattle]:visible')
    const loadMs=await p.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd))
    const clickMs=await time('continueBattle','[data-act=pause].active')
    assert.ok(await p.isVisible('#map'))
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.equal(await p.inputValue('#speed'),String(speed))
    const clock=await p.innerText('#clock')
    assert.match(clock,/119:59\s*\/\s*120:00/)
    assert.match(await p.innerText('#helmMode'),/Manual/)
    return {loadMs,...clickMs,clock,speed}
  }
  run.continue=await resume(0)
  await p.click('[aria-label="Increase speed"]')
  assert.equal(await p.inputValue('#speed'),'1')
  await click('menu')
  run.savePrompt=await time('saveBattle','[data-act=replaceBattle]')
  run.replace=await time('replaceBattle','#panel[open] h2','Battle saved')
  const [saved,backup]=await p.evaluate(()=>[localStorage.getItem('abyss.single.1'),localStorage.getItem('abyss.single.1.backup')])
  assert.equal(backup,fixture)
  assert.deepEqual(JSON.parse(saved).slice(0,4),[99,7,7199,[...original.inputs,[7199,'speed',1]]])
  run.saved=saved
  run.restored=await resume(1)
  if(i===0)await p.screenshot({path:out+'/restored.jpg',quality:70})
  console.log(run)
  await p.context().close()
}
try{
  for(let i=0;i<3;i++)await check(i)
  const final=decodeBattle(report.runs[0].saved)
  assert.equal(final.state.targetSpeed,1)
  assert.equal(final.state.battle.expiredAt,1320)
  assert.ok(report.runs.every(r=>r.saved===report.runs[0].saved))
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
