// npm run build && npm run offline && OUT=/tmp/survey-pier node tools/survey-pier.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

import {serviceLedger} from '../captain-review.js'

const volunteer=process.argv.includes('--volunteer')
const mission=volunteer?'explore':'survey'
const out=process.env.OUT||(volunteer?'/tmp/vol-pier':'/tmp/survey-pier')
const {port}=JSON.parse(await readFile('docs/evidence/morrow-history/report.json'))
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
function approach(){
  let raw=port
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(storage).career,mission,volunteer)
  const {state:s,inputs}=prepareDeparture(career)
  function helm(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function advance(to){
    while(!s.result&&s.time<to){step(s);respond(s)}
  }
  if(!volunteer)helm('heading',22)
  advance(480)
  if(volunteer)helm('volunteerSurvey')
  helm('speed',0)
  advance(550)
  assert.equal(s.battle.career.survey.at,549)
  helm('heading',255)
  helm('speed',9)
  advance(960)
  assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
  return raw
}
const savedApproach=approach()
const first=decode(port).career
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={mission,sha256:createHash('sha256').update(body).digest('hex'),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale,route){
  const take=route==='take'
  const id=width+'-'+route,run={width,height,scale,route,take}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:savedApproach}]}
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
  const button='[data-act=takeSupplies]'
  async function orders(stage,available){
    await enter('#patrolTaskNow')
    run[stage]=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot(stage)
    assert.equal(await p.isVisible(button),available,run[stage])
  }
  async function setHelm(key,value){
    await enter('#'+key+'Edit')
    await press(value>180?'End':'Home')
    if(key==='heading')await press('PageUp')
    const delta=value-Number(await p.inputValue('#'+key))
    for(let i=0;i<Math.abs(delta);i++)await press(delta>0?'ArrowRight':'ArrowLeft')
    await press('Escape')
    assert.equal(Number(await p.inputValue('#'+key)),value)
  }
  async function checkpoint(){
    const before=await read()
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    assert.equal(career.mission,mission)
    assert.deepEqual(career.portReport,first.portReport)
    assert.equal(serviceLedger(career).followupAssists,0)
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
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),savedApproach)
    run.approach=await read()
    assert.equal(run.approach.time,960)
    assert.deepEqual(run.approach.helm,[255,9,38])
    await shot('approach')
    await orders('offer',true)
    assert.match(run.offer,/Weather report sent/)
    assert.match(run.offer,/West Pier · In range/)
    assert.match(run.offer,/06:20 UTC/)
    assert.match(run.offer,/Optional · Take supplies/)
    assert.match(run.offer,/Deliver to Faslane for one West Pier assist/)
    if(take)await enter(button)
    else await press('Escape')
    assert.ok(!await p.isVisible('#patrolDesk'))
    run.decision=await read()
    assert.deepEqual({...run.decision,task:run.approach.task},run.approach)
    const {state,inputs}=await checkpoint()
    run.distance=Math.hypot(state.x+1000,state.y-2500)
    assert.ok(run.distance<=400)
    run.inputs=inputs
    assert.deepEqual(inputs.filter(row=>row[1]==='takeSupplies'),take?[[960,'takeSupplies',null]]:[])
    assert.deepEqual(inputs.filter(row=>row[1]==='volunteerSurvey'),volunteer?[[480,'volunteerSurvey',null]]:[])
    assert.equal(state.battle.career.survey.volunteeredAt,volunteer?480:undefined)
    assert.equal(state.battle.career.survey.at,549)
    assert.equal(state.battle.career.suppliesAt,take?960:undefined)
    await shot('resumed')
    await orders('restored',!take)
    if(take)assert.match(run.restored,/Deliver supplies to Faslane for one West Pier assist/)
    else assert.equal(run.restored,run.offer)
    await press('Escape')
    // Manual helm to East exit. The survey has no Auto control.
    await setHelm('heading',43)
    await setHelm('speed',16)
    await advance(1216)
    await orders('closed',false)
    assert.match(run.closed,take?/Report sent · Supplies aboard/:/Weather report sent/)
    await press('Escape')
    await advance('port')
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    const saved=decode(await slot())
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.portReport,first.portReport)
    run.result=saved.career.secondReport
    run.ledger=serviceLedger(saved.career)
    assert.equal(run.result.volunteeredAt,volunteer?480:undefined)
    assert.equal(run.result.reportedAt,549)
    assert.equal(run.result.suppliesAt,take?960:undefined)
    assert.equal(run.result.time,1627)
    assert.equal(run.ledger.assigned,Number(!volunteer))
    assert.equal(run.ledger.completed,Number(!volunteer))
    assert.equal(run.ledger.assisted,Number(volunteer))
    assert.equal(run.ledger.followupAssists,Number(take))
    assert.match(run.returned,/Weather report sent to Morrow/)
    assert.equal(run.returned.includes('West Pier supplies delivered'),take)
    assert.equal(run.returned.includes('West Pier assist'),take)
    const settled=await slot()
    for(let visit=0;visit<2;visit++){
      if(visit){
        await p.reload()
        await p.clock.fastForward(100)
        await enter('#continueCareer')
      }
      await enter('#serviceRecord')
      const record=await p.innerText('#captainReview')
      if(!visit)run.record=record
      else assert.equal(record,run.record)
      for(const attr of ['data-completed','data-assigned'])assert.equal(await p.getAttribute('#reviewTotals',attr),String(Number(!volunteer)))
      assert.equal(await p.getAttribute('#reviewTotals','data-assisted'),String(Number(volunteer)))
      if(volunteer)assert.match(record,/None assigned/)
      assert.equal(await p.getAttribute('#reviewTotals','data-followups'),String(Number(take)))
      assert.equal(record.includes('West Pier assists'),take)
      assert.equal(record.includes('Delivered to Faslane'),take)
      assert.equal(await slot(),settled)
      if(visit)await shot('record')
    }
    console.log(id,run.result,run.ledger.followupAssists)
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
    const [skipped,taken]=await Promise.all([play(...size,'bypass'),play(...size,'take')])
    assert.deepEqual(skipped.approach,taken.approach)
    assert.equal(skipped.offer,taken.offer)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
