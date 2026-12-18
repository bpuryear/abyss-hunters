import test from 'node:test'
import {readFileSync} from 'node:fs'
import {standingDown,warHint} from './captain-flow.js'
import {patrolTask} from './patrol-task.js'
import {watchView} from './watch-view.js'
import assert from 'node:assert/strict'
import {startWarPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'
import {campaignStamp} from './captain-calendar.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {availableOrders,displacement,tourOver,warPatrolLimit} from './war-patrol.js'

const career={version:2,name:'Clarke',seed:7}
function command(){
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  function patrol(mission,id,shots,prior={journal:[],reports:[],raw:null},kind='single'){
    const sunk=prior.reports.flatMap(r=>r.sunk)
    const s=startWarPatrol({career,reports:prior.reports},mission)
    const inputs=[[0,'ocean207-2',0,'manual']]
    function issue(key,value=null){
      record(inputs,s,key,value)
      if(key==='select')s.battle.selected=value
      else order(s,key,value)
    }
    function wait(n){
      while(n--&&!s.result){
        step(s)
        if(!s.result)respond(s)
      }
    }
    assert.ok(campaignStamp(s).startsWith(prior.reports.length?'19 June':'18 June'))
    for(const loss of sunk)assert.ok(!s.contacts.some(v=>v.id===loss))
    const checkpoint=saveWar(career,prior.journal,s,inputs,prior.raw,storage)
    assert.ok(checkpoint.ok)
    assert.equal(loadCaptain(storage).replay.state.battle.career.mission,mission)
    if(shots){
      for(let i=0;i<4&&!s.battle.seen164[id];i++){
        issue('survey','Sonar')
        wait(12)
      }
      issue('select',id)
      if(prior.reports.some(r=>r.heavySpent))assert.equal(order(s,'prepare','heavy'),false)
      for(let i=0;i<shots;i++){
        issue('prepare',kind)
        wait(kind==='heavy'?24:4)
        issue('fire')
        wait(36)
      }
    }
    if(shots===1&&kind==='single'){wait(54);issue('patch');respond(s)}
    issue('guide')
    wait(2000)
    assert.equal(s.result,'win')
    assert.equal(saveWar(career,prior.journal,s,inputs,prior.raw,storage).reason,'changed')
    assert.ok(saveWar(career,prior.journal,s,inputs,checkpoint.raw,storage).ok)
    const restored=loadCaptain(storage)
    assert.equal(restored.replay,null)
    return restored
  }
  return {storage,patrol}
}
test('two logged patrols remove a sunk submarine and credit each naval contact once',()=>{
  const {storage,patrol}=command()
  const first=patrol('wolf','C04',2)
  assert.deepEqual(availableOrders(first.reports[0].sunk),['raider','sweep'])
  const last=patrol('raider','C05',2,first)
  assert.equal(tourOver(last.reports),true)
  assert.equal(displacement([...last.reports.flatMap(r=>r.sunk),'C04']),11600)
  storage.setItem('',last.raw.replace('Clarke','ClarkeX'))
  assert.ok(loadCaptain(storage).error)
})
test('unopposed return and a damaged transport earn no displacement',()=>{
  const {patrol}=command()
  const first=patrol('sweep',null,0)
  assert.equal(tourOver(first.reports),false)
  const last=patrol('raider','C05',1,first)
  assert.deepEqual(last.reports[1].damaged,['C05'])
  assert.equal(last.reports.length,warPatrolLimit)
  assert.ok(tourOver(last.reports))
  const extended=JSON.parse(last.raw)
  extended.journal.push(extended.journal[0])
  assert.ok(loadCaptain({getItem:()=>JSON.stringify(extended)}).error)
  assert.equal(displacement(last.reports.flatMap(r=>r.sunk)),0)
})

test('the heavy upgrade is spent for the full tour after one launch',()=>{
  const {patrol}=command()
  const first=patrol('wolf','C04',1,undefined,'heavy')
  assert.equal(first.reports[0].heavySpent,true)
  assert.deepEqual(first.reports[0].sunk,['C04'])
  const last=patrol('raider','C05',2,first)
  assert.equal(last.reports[1].heavySpent,true)
  assert.deepEqual(last.reports[1].sunk,['C05'])
})


for(const [journal,loss,repair,tonnes] of [['empty','C04','C05',3200],['empty-reverse','C05','C04',8400]]){
  test('Free patrol after '+loss+' sunk and '+repair+' under repair resumes and logs one Guide return',()=>{
    const frozen=stage=>readFileSync(new URL('./docs/evidence/faslane-stand-down/'+journal+'-'+stage+'.json',import.meta.url),'utf8')
    let raw=readFileSync(new URL('./docs/evidence/sable-next-hunt/'+journal+'.json',import.meta.url),'utf8').trim()
    const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
    const port=loadCaptain(storage)
    assert.equal(standingDown(port),true)
    assert.match(warHint(port),/Standing down at Faslane/)
    const [first]=port.reports
    assert.deepEqual(first.sunk,[loss])
    assert.deepEqual(first.service.repairs,[repair])
    assert.deepEqual(availableOrders(first.sunk,first),['sweep'])
    for(const mission of ['wolf','raider','pursuit'])assert.throws(()=>startWarPatrol(port,mission),/unavailable/)
    const next=startWarPatrol(port,'sweep')
    assert.ok(saveWar(port.career,port.journal,next,[[0,'ocean207-2',0,'manual']],raw,storage).ok)
    const active=frozen('active')
    assert.equal(raw,active)
    const resumed=loadCaptain(storage)
    assert.equal(standingDown(resumed),false)
    assert.match(warHint(resumed),/Chart and timers paused/)
    assert.deepEqual(resumed.reports,[first])
    const {state:s,inputs}=resumed.replay
    for(const view of [s,watchView(s)]){
      const task=patrolTask(view)
      assert.equal(task.task,'Return to Faslane')
      assert.match(task.orders,/No listed targets · Weapons cannot fire/)
      assert.doesNotMatch(task.orders,/Petrel|Kelda|Patrol complete/)
    }
    record(inputs,s,'guide',null)
    order(s,'guide')
    while(!s.result&&s.time<3000){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.result,'win')
    const finish=()=>saveWar(resumed.career,resumed.journal.slice(0,-1),s,inputs,active,storage)
    assert.ok(finish().ok)
    assert.equal(finish().reason,'changed')
    assert.equal(raw,frozen('complete'))
    assert.equal(standingDown(loadCaptain(storage)),false)
    assert.match(warHint(loadCaptain(storage)),/Operation report/)
    const {reports,replay}=loadCaptain(storage)
    assert.equal(replay,null)
    assert.deepEqual(reports[0],first)
    assert.equal(reports.length,2)
    assert.equal(tourOver(reports),true)
    assert.deepEqual(reports[1].sunk,[])
    assert.equal(displacement(reports.flatMap(r=>r.sunk)),tonnes)
  })
}

test('An eligible target or a final operation outcome bypasses stand-down',()=>{
  const raw=readFileSync(new URL('./docs/evidence/sable-next-hunt/empty.json',import.meta.url),'utf8')
  const port=loadCaptain({getItem:()=>raw})
  const [first]=port.reports
  for(const [change,hint] of [
    [{service:{...first.service,repairs:[]}},'Patrol report'],
    [{sunk:['C04','C05']},'Operation report'],
    [{exit:null},'Command lost'],
    [{service:{...first.service,delay:86400}},'Operation report']
  ]){
    const slot={...port,reports:[{...first,...change}]}
    assert.equal(standingDown(slot),false)
    assert.ok(warHint(slot).endsWith(hint))
  }
})

for(const mission of ['wolf','pursuit','sweep']){
  test('Reid cannot defer pursuit to a third patrol after '+mission,()=>{
    let raw=readFileSync(new URL('./docs/evidence/final-assignment/reid.json',import.meta.url),'utf8').trim()
    const storage={getItem:()=>raw,setItem:(_,v)=>raw=v}
    const first=loadCaptain(storage)
    assert.deepEqual(availableOrders([],first.reports[0]),['wolf','pursuit','sweep'])
    const s=startWarPatrol(first,mission)
    assert.equal(s.battle.reportUntil?.C05??null,mission==='pursuit'?180:null)
    const inputs=[[0,'ocean207-2',0,'manual']]
    record(inputs,s,'guide',null)
    order(s,'guide')
    while(!s.result&&s.time<2000){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.result,'win')
    assert.ok(saveWar(first.career,first.journal,s,inputs,raw,storage).ok)
    const last=loadCaptain(storage)
    assert.deepEqual(last.reports.map(r=>r.mission),['sweep',mission])
    assert.match(warHint(last),/Operation report/)
    assert.throws(()=>startWarPatrol(last,'pursuit'),/Orders unavailable/)
  })
}
