// BUILD=../Abyss-0.208.0.html node tools/latency209.mjs, then node tools/latency209.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'

const fixture='[103,7,1320,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],31943149]'
const trip=decodeBattle(fixture)
assert.equal(encodeBattle(trip.state,trip.inputs),fixture)
assert.equal(trip.state.battle.expiredAt,1320)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.208.0.html')??false
const root='docs/evidence/core209'
const out=process.env.OUT||root+'/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1152,height:720}
const report={baseline,viewport,fixture,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  method:'Three fresh browser contexts. Real time in milliseconds from Q keydown capture to first animation frame with visible exit controls, then to the following frame. Repeat after Escape without advancing simulation. No virtual clock.',runs:[],errors:[]}

async function check(i){
  const run={}
  report.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const readings=()=>p.evaluate(()=>({
    helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    mode:document.querySelector('#helmMode').innerText,
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  run.before=await readings()
  assert.equal(run.before.clock,'22:00 / 120:00')
  assert.equal(run.before.helm[1],'0')
  assert.match(run.before.mode,/Manual/)
  assert.ok(run.before.paused)
  for(const attempt of ['first','repeat']){
    await p.evaluate(()=>{
      window.measured=null
      window.addEventListener('keydown',e=>{
        if(e.code!=='KeyQ')return
        const start=performance.now()
        function poll(){
          const el=document.querySelector('#panel[open] #passageReview [data-act=confirmPassage]')
          if(!el?.getClientRects().length)return requestAnimationFrame(poll)
          const visibleMs=Math.round(performance.now()-start)
          requestAnimationFrame(()=>window.measured={visibleMs,nextFrameMs:Math.round(performance.now()-start)})
        }
        requestAnimationFrame(poll)
      },{capture:true,once:true})
    })
    await p.keyboard.press('q')
    run[attempt]=await (await p.waitForFunction(()=>window.measured)).jsonValue()
    const text=await p.innerText('#panel[open]')
    assert.match(text,/Compare exits/)
    assert.ok(await p.isVisible('#panel[open] h2:focus'))
    if(i===0&&attempt==='first'){
      report.text=text
      await p.screenshot({path:out+'/compare.jpg',quality:70})
    }
    assert.equal(text,report.text)
    await p.keyboard.press('Escape')
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.deepEqual(await readings(),run.before)
  }
  run.after=await readings()
  console.log(run.first,run.repeat)
  await p.context().close()
}
try{
  for(let i=0;i<3;i++)await check(i)
  for(const attempt of ['first','repeat']){
    const median=key=>report.runs.map(run=>run[attempt][key]).sort((a,b)=>a-b)[1]
    report[attempt]={medianVisibleMs:median('visibleMs'),medianNextFrameMs:median('nextFrameMs')}
  }
  if(!baseline){
    const reference=JSON.parse(await readFile(process.env.BEFORE||root+'/before/report.json','utf8'))
    assert.equal(reference.fixture,fixture)
    assert.equal(reference.text,report.text)
    report.samePanel=true
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
