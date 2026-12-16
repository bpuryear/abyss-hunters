// npm run build && npm run offline && OUT=/tmp/free-mail node tools/free-mail.mjs
// BUILD=/tmp/ebd07b8.html OUT=/tmp/free-mail-before node tools/free-mail.mjs --baseline
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'
import {serviceLedger} from '../captain-review.js'

const out=process.env.OUT||'results/free-mail'
const fixture=JSON.parse(await readFile('docs/evidence/second-patrol/m.json','utf8'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const port=Object.values(fixture.slots).find(raw=>decode(raw)?.inPort)
const first=decode(port).career
assert.equal(first.name,'Mackenzie')
assert.equal(first.portReport.responder,'Sable')
await mkdir(out,{recursive:true})
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={baseline,sha256:hash(body),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale,take,speed){
  const id=width+'-'+(speed?'pass-'+speed:take?'take':'decline'),run={width,height,scale,take,speed}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:port}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
    return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  async function advance(target){
    for(let i=0;i<65;i++){
      if(await p.isVisible('#panel[open]')){
        assert.equal(target,'port')
        return
      }
      const state=await read()
      if(state.time===target){
        if(!state.paused)await press('Space')
        assert.ok((await read()).paused)
        return
      }
      for(let j=0;j<6&&(await read()).rate!==32;j++)await press('t')
      if((await read()).paused)await press('Space')
      await p.clock.fastForward(1000)
    }
    throw Error('Did not reach '+target+' by '+await p.innerText('#clock'))
  }
  const button='[data-act=takeMail]'
  async function orders(stage,available){
    await enter('#patrolTaskNow')
    run[stage]=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot(stage)
    assert.equal(await p.isVisible(button),available,run[stage])
  }
  // The normal take/decline pair pauses to inspect Orders. This pair never
  // touches the controls from departure until the game returns to port.
  async function pass(){
    const departure=await slot()
    run.departure=hash(departure)
    if(speed===16){
      await enter('#speedEdit')
      for(let i=9;i<16;i++)await press('ArrowRight')
      await press('Escape')
    }
    for(let i=0;i<6&&(await read()).rate!==32;i++)await press('t')
    assert.equal((await read()).rate,32)
    await press('Space')
    const samples=run.samples=[],changes=run.changes=[]
    const arrival=speed===9?1267:750
    for(let time=32;time<arrival;time+=32){
      await p.clock.fastForward(1000)
      const state=await read()
      assert.equal(state.time,time)
      assert.equal(state.paused,false)
      assert.equal(state.rate,32)
      assert.deepEqual(state.helm,[22,speed,38])
      assert.equal(await slot(),departure)
      assert.ok(await p.isVisible('#map')&&!await p.isVisible('#patrolDesk')&&!await p.isVisible('#panel[open]'))
      if(changes.at(-1)?.task!==state.task){
        changes.push({time,task:state.task})
        await shot(String(time))
      }
      if(state.task.includes('Lark')){
        assert.equal(state.task,'Lark alongside · Optional mail\n'+(baseline?'Open Orders · By 06:15 UTC':'Orders while within 400 m'))
        samples.push(time)
      }
    }
    assert.deepEqual(samples,speed===9?[448,480,512,544,576,608]:[288,320])
    assert.match(changes.find(c=>c.time===samples.at(-1)+32).task,/Free patrol/)
    await p.clock.fastForward(1000)
    const raw=await slot(),saved=decode(raw)
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.secondReport,{time:arrival,collectedAt:null})
    run.port=hash(raw)
    run.assisted=serviceLedger(saved.career).assisted
    assert.equal(run.assisted,serviceLedger(first).assisted)
    console.log(id,samples,arrival)
    return run
  }
  async function checkpoint(){
    const before=await read()
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    assert.equal(career.mission,'explore')
    assert.deepEqual(career.portReport,first.portReport)
    assert.equal(replay.state.time,before.time)
    assert.equal(replay.state.goal.name,'East exit')
    assert.ok(!replay.state.battle.guided)
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
    assert.deepEqual(await read(),{...before,rate:1})
    return replay
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    await enter('[data-patrol=explore]')
    await enter('#areaLinden')
    await shot('board')
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    assert.deepEqual((await read()).helm,[22,9,38])
    if(speed)return await pass()
    await advance(512)
    const {state:s}=await checkpoint()
    run.distance=Math.hypot(s.x-(500+s.time),s.y-2500)
    assert.ok(s.time===512&&run.distance<=400&&!s.battle.career.pickup?.at)
    run.approach=await read()
    await orders('offer',true)
    assert.match(run.offer,/400 m of Lark by 06:15 UTC/)
    assert.doesNotMatch(run.offer,/Open Orders/)
    assert.match(run.offer,/one assist/)
    if(take)await p.click(button)
    else await press('Escape')
    assert.ok(!await p.isVisible('#patrolDesk'))
    run.decision=await read()
    assert.deepEqual({...run.decision,task:run.approach.task},run.approach)
    assert.equal(/mail aboard/i.test(run.decision.task),take)
    const {state,inputs}=await checkpoint()
    run.inputs=inputs
    assert.deepEqual(inputs.filter(row=>row[1]==='takeMail'),take?[[512,'takeMail',null]]:[])
    assert.equal(state.battle.career.pickup?.at??null,take?512:null)
    await shot('resumed')
    await orders('restored',!take)
    await press('Escape')
    await advance(928)
    await orders('closed',false)
    await press('Escape')
    await advance('port')
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    assert.match(run.returned,take?/Island mail delivered/:/Linden Roads patrol complete/)
    assert.equal(run.returned.includes('Island mail delivered'),take)
    const saved=decode(await slot())
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.portReport,first.portReport)
    run.result=saved.career.secondReport
    run.ledger=serviceLedger(saved.career)
    assert.equal(run.result.collectedAt,take?512:null)
    assert.equal(run.result.time,1267)
    assert.equal(run.ledger.assigned,0)
    assert.equal(run.ledger.assisted,take?2:1)
    console.log(id,run.result,run.ledger.assisted)
    return run
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
  report.browser=browser.version()
  for(const size of [[1440,900,120],[1920,1080,100]]){
    await Promise.all([play(...size,false,9),play(...size,false,16)])
    if(baseline)continue
    const [skipped,taken]=await Promise.all([play(...size,false),play(...size,true)])
    assert.deepEqual(skipped.approach,taken.approach)
    assert.equal(skipped.offer,taken.offer)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
