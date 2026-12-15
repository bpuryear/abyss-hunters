// BASELINE=1 records the old stopped watch. BUILD, OUT, WIDTH and HEIGHT are optional.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
import {order,step} from '../sim.js'
import {select,staffed} from './north123.mjs'

const baseline=process.env.BASELINE==='1'
const out=process.env.OUT||'/tmp/pilot140'+(baseline?'-old':'')
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.139.0.html':'dist/Abyss.html'))
await mkdir(out,{recursive:true})
const seed=652733259
const s=startEncounter(seed,false,0,true,'ocean112','auto')
assert.equal(staffed(s),'outer')
assert.equal(s.battle.duty.mode,'sealed')
select(s,'outer')
while(s.time<60&&!s.result)step(s)
order(s,'speed',0)
while(s.time<180&&!s.result)step(s)
assert.equal(s.battle.secured,180)
const inputs=[[0,'ocean112',0,'auto'],[0,'divert',null],[0,'speed',16],[60,'speed',0]]
const raw=encodeBattle(s,inputs)
assert.deepEqual(decodeBattle(raw).state,s)
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const report={seed,inputs,baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),errors:[],steps:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(125)
  const key=async k=>{await p.keyboard.press(k);await tick()}
  const paused=()=>p.isVisible('[data-act=pause].active')
  const click=async selector=>{
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector+' clipped')
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selector+' obscured')
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick()
  }
  const shot=async name=>{
    const state=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      rate:document.querySelector('[data-rate].active')?.dataset.rate,
      paused:!!document.querySelector('[data-act=pause].active'),
      watch:document.querySelector('#watchLine')?.innerText,
      panel:document.querySelector('#panel[open]')?.innerText
    }))
    report.steps.push({name,...state})
    console.log(name,state)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    return state
  }
  await click('[data-act=continueBattle]')
  const before=await shot('before')
  assert.ok(before.paused)
  assert.match(before.clock,/^03:00/)
  if(!baseline){
    await key('w')
    const review=await shot('review')
    assert.match(review.clock,/^03:00/)
    assert.equal(await p.locator('.pilotTable tbody tr').count(),6)
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
    await click('#stationReview [data-act=close]')
    assert.ok(await paused())
    assert.equal(await p.innerText('#watchLine'),before.watch)
    await key('w')
    assert.equal(await p.innerText('#panel'),review.panel)
    await click('[data-act=takePilot]')
    assert.ok(!await p.isVisible('#panel[open]'))
    await click('[data-rate="16"]')
    if(await paused())await key('Space')
    assert.ok(!await paused())
    for(let i=0;i<45&&!await paused();i++)await p.clock.fastForward(500)
    const after=await shot('after')
    assert.match(after.clock,/^05:15/)
    assert.ok(after.paused)
    await key('q')
    const routes=await shot('routes')
    assert.ok(await p.isVisible('#passageReview'))
    assert.equal(routes.clock,after.clock)
    if(process.env.FINISH){
      await click('#passageReview [data-act=confirmPassage]')
      const done=()=>p.isVisible('#reviewTime')
      for(let i=0;i<25&&!await done();i++){
        await key('n')
        for(let j=0;j<80&&!await done()&&!await paused();j++)await p.clock.fastForward(1000)
      }
      assert.ok(await done())
      const end=await shot('end')
      assert.match(end.panel,/You requested a relief pilot/)
      assert.match(end.panel,/Pilot aboard · Both holds 12 s/)
      assert.match(end.panel,/Leave 22:51 · Board 21:48/)
      assert.ok(await p.locator('.pilotEstimate').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.clientHeight<30))
      assert.match(end.clock,/^21:48/)
      assert.match(await p.innerText('#reviewMission'),/Pilot aboard · 05:15/)
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
