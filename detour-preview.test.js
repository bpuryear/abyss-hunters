import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {create,forecast,order,step} from './sim.js'
import {previewDetour,previewHeading,entryText,detourOptions,commitDetour} from './detour-preview.js'

import {record,encodeBattle,decodeBattle} from './single-check.js'

const ocean=()=>startEncounter(1987,false,0,true,'ocean')

// Compare with the public order path, including its heading and speed changes.
function check(s,point){
  const before=structuredClone(s),copy=structuredClone(point)
  const committed=structuredClone(s)
  assert.equal(order(committed,'waypoint',copy),true)
  const result=previewDetour(s,point)
  assert.deepEqual(result.current,forecast(s))
  assert.deepEqual(result.proposed,forecast(committed))
  assert.equal(result.speed,committed.targetSpeed)
  assert.deepEqual(point,copy)
  assert.deepEqual(s,before)
  return result
}

test('W1 preview matches a real order and leaves the helm, log and journal state alone',()=>{
  const s=ocean()
  const first=check(s,[200,350])
  assert.equal(first.speed,16)
  assert.equal(first.proposed.arrival,948)
  assert.equal(entryText(s,first.proposed),'15:48')
  assert.ok(check(s,[200,0]).proposed.wideBy>60)
  order(s,'speed',22)
  assert.equal(check(s,[20000,-20000]).speed,22)
})

test('moving and cancelling an active W1 preserve the original closing leg until committed',()=>{
  const s=ocean()
  order(s,'waypoint',[200,350])
  for(let i=0;i<10;i++)step(s)
  assert.equal(s.battle.waypointClosing,true)
  const move=check(s,[2500,3500])
  assert.notEqual(move.current.waypointArrival,move.proposed.waypointArrival)
  assert.equal(entryText(s,move.current),'15:48')
  assert.ok(order(s,'waypoint',[2500,3500]))
  assert.deepEqual(forecast(s),move.proposed)
  order(s,'speed',9)
  const direct=check(s,null)
  assert.equal(direct.speed,9)
  assert.ok(direct.current.waypointArrival)
  assert.equal(direct.proposed.waypointArrival,undefined)
  assert.ok(order(s,'waypoint',null))
  assert.deepEqual(forecast(s),direct.proposed)
})

test('entry uses encounter clock and distinguishes the last possible tick from a missed deadline',()=>{
  const s=ocean()
  s.time=s.deadline-948
  assert.equal(entryText(s,check(s,[200,350]).proposed),'22:00')
  s.time++
  const late=check(s,[200,350]).proposed
  assert.equal(late.arrival,undefined)
  assert.equal(entryText(s,late),'No entry by 22:00')
  const coastal=startEncounter(1987,false,0,true,'offshore')
  assert.equal(entryText(coastal,check(coastal,[16000,15000]).proposed),'No entry by 05:30')
  coastal.time=19
  coastal.deadline=800
  assert.equal(entryText(coastal,check(coastal,[16000,15000]).proposed),'No entry by 06:19')
})

test('invalid previews do not erase a planned leg or alter other modes',()=>{
  const s=ocean()
  order(s,'waypoint',[200,350])
  const before=structuredClone(s)
  for(const point of [undefined,{},[],[1],[0,0,1],[1,NaN],['1',0],[1.5,0],[-20001,0],[0,20001]]){
    assert.equal(previewDetour(s,point),null)
  }
  assert.deepEqual(s,before)
  assert.equal(previewDetour(create(),[1,2]),null)
  s.result='loss'
  assert.equal(previewDetour(s,null),null)
})

test('entry via W1 must come after the turn even if already on station',()=>{
  const s=startEncounter(145,true,0,true,'crossing')
  s.x=s.goal.x
  s.y=s.goal.y
  const short=check(s,[s.x,s.y+700]).proposed
  assert.ok(short.arrival>short.waypointArrival)
  const far=check(s,[s.x,s.y-17000]).proposed
  assert.equal(far.arrival,undefined)
})

test('a manual heading preview leaves auto helm, W1 and the live log untouched',()=>{
  const s=ocean()
  order(s,'waypoint',[500,600])
  const before=structuredClone(s)
  const preview=previewHeading(s,-72.8)
  assert.deepEqual(s,before)
  assert.equal(preview.heading,287)
  order(s,'heading',preview.heading)
  assert.equal(s.battle.guided,false)
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.targetSpeed,before.targetSpeed)
  assert.deepEqual(preview.proposed,forecast(s))
})

test('heading preview normalizes north, respects a stopped boat and rejects invalid drafts',()=>{
  const s=ocean()
  s.speed=s.targetSpeed=0
  const preview=previewHeading(s,359.8)
  assert.equal(preview.heading,0)
  assert.ok(preview.proposed.points.every(p=>p.x===s.x&&p.y===s.y))
  assert.equal(previewHeading(s,NaN),null)
  assert.equal(previewHeading({...s,result:'loss'},14),null)
  assert.equal(previewHeading(create(1987),14),null)
})

test('detour speed options reproduce actual holds and cooling under the stated no-incident assumption',()=>{
  const s=ocean(),point=[200,350],before=structuredClone(s)
  const choices=detourOptions(s,point)
  assert.deepEqual(s,before)
  assert.deepEqual(choices.map(c=>[c.speed,c.finish,c.proposed.trip]),[
    [16,959,undefined],[9,undefined,undefined],[12,1271,undefined],[22,1103,53],[28,1086,43]
  ])
  for(const choice of choices){
    const run=ocean()
    run.battle.secured=1
    run.battle.enemyAt=Infinity // isolate movement and traffic from new incidents
    assert.ok(commitDetour(run,point,choice))
    assert.deepEqual(forecast(run),choice.proposed)
    let cooling
    while(!run.result&&run.time<run.deadline){
      step(run)
      if(run.battle.drive.cooldown)cooling??=run.time
    }
    assert.equal(cooling,choice.proposed.trip)
    assert.equal(run.result,choice.noWindow?'loss':'win')
    assert.equal(run.time,choice.finish??run.deadline)
  }
})

test('a hold may finish exactly at expiry before W1 even when post-turn entry is absent',()=>{
  const s=startEncounter(118,true,0,true,'crossing')
  s.time=1309
  s.battle.secured=1
  s.battle.plan.seconds=1
  s.x=s.goal.x
  s.y=s.goal.y
  s.speed=s.targetSpeed=0
  const [choice]=detourOptions(s,[0,0])
  assert.equal(choice.noWindow,false)
  assert.equal(choice.uncertain,true)
  assert.equal(choice.finish,undefined)
  assert.equal(choice.proposed.arrival,undefined)
  assert.equal(choice.eta,1)
  commitDetour(s,[0,0],choice)
  for(let i=0;i<11;i++)step(s)
  assert.equal(s.time,s.deadline)
  assert.equal(s.result,'win')
})

test('chosen speed applies after setting, moving and removing W1 and replays exactly',()=>{
  const s=ocean(),inputs=[[0,'ocean',0]]
  const issue=(state,key,value)=>{
    const accepted=order(state,key,value)
    record(inputs,state,key,value)
    return accepted
  }
  for(const [point,speed] of [[[200,350],9],[[1500,500],28],[null,12]]){
    const before=structuredClone(s)
    const choice=detourOptions(s,point).find(o=>o.speed===speed)
    assert.deepEqual(s,before)
    assert.ok(commitDetour(s,point,choice,issue))
    assert.equal(s.targetSpeed,speed)
    assert.deepEqual(forecast(s),choice.proposed)
    step(s)
    assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  }
})

test('repair lock and a direct order on station cannot be overridden by speed selection',()=>{
  const s=ocean()
  s.repairing=30
  s.targetSpeed=0
  assert.deepEqual(detourOptions(s,[200,350]).map(o=>o.speed),[0])
  s.repairing=0
  s.x=s.goal.x
  s.y=s.goal.y
  assert.deepEqual(detourOptions(s,null).map(o=>o.speed),[0])
})

test('seed 6 · a partial hold before closure is reset and entry on reopening counts',()=>{
  const s=startEncounter(6,false,0,true,'ocean')
  const point=[200,350]
  const choices=detourOptions(s,point)
  const cruise=choices.find(o=>o.speed===16),fast=choices.find(o=>o.speed===28)
  assert.equal(cruise.finish,791)
  assert.equal(fast.eta,876)
  assert.equal(fast.finish,980)
  s.battle.secured=1
  s.battle.enemyAt=Infinity
  commitDetour(s,point,fast)
  for(const [time,held] of [[878,3],[879,0],[969,1],[980,12]]){
    while(!s.result&&s.time<time)step(s)
    assert.equal(s.time,time)
    assert.equal(s.battle.plan.seconds,held)
  }
  assert.equal(s.result,'win')
})
