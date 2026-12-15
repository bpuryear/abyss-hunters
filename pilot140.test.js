import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle,retryAt} from './single-check.js'

function advance(s,time){
  while(!s.result&&s.time<time){
    step(s)
    if(!s.result)respond(s)
  }
}

function relief(){
  const s=startEncounter(652733259,false,0,true,'ocean112','auto')
  const inputs=[[0,'ocean112',0,'auto']]
  order(s,'divert')
  record(inputs,s,'divert')
  order(s,'speed',16)
  record(inputs,s,'speed',16)
  advance(s,60)
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  advance(s,180)
  assert.equal(s.battle.secured,180)
  assert.equal(s.speed,0)
  assert.equal(s.goal.name,'Outer reach')
  return {s,inputs}
}

function save(s,inputs){
  const raw=encodeBattle(s,inputs)
  const copy=decodeBattle(raw)
  assert.deepEqual(copy.state,s)
  assert.equal(encodeBattle(copy.state,copy.inputs),raw)
  return copy
}

test('a v15 relief journal without an order never takes the pilot automatically',()=>{
  const raw='[15,652733259,225,[[0,"ocean112",0,"auto"],[0,"divert",null],[0,"speed",16],[60,"speed",0]],3885303615]'
  const {state,inputs}=decodeBattle(raw)
  assert.equal(state.battle.duty.boarding,undefined)
  assert.equal(state.battle.traffic.main.hold,210)
  assert.equal(order(state,'takePilot'),false)
  assert.equal(encodeBattle(state,inputs),raw)
})

test('the pilot order survives saving and retries on each side of the decision and completion',()=>{
  const {s,inputs}=relief()
  assert.equal(order(s,'takePilot'),true)
  record(inputs,s,'takePilot')
  assert.equal(order(s,'takePilot'),false)
  assert.throws(()=>encodeBattle(s,[...inputs,[180,'takePilot',null]]),/did not replay/)
  save(s,inputs)
  advance(s,314)
  assert.equal(s.battle.duty.boarding,'waiting')
  save(s,inputs)
  advance(s,315)
  assert.equal(s.battle.duty.boarding,'aboard')
  const {review}=save(s,inputs)
  order(s,'speed',16)
  record(inputs,s,'speed',16)
  advance(s,700)
  for(const hold of [s.goal.hold,s.battle.traffic.main.hold,s.battle.traffic.alternate.hold])assert.equal(hold,12)
  save(s,inputs)
  advance(s,s.deadline)
  assert.ok(s.result)
  for(const [time,status] of [[180,undefined],[181,'waiting'],[314,'waiting'],[315,'aboard']]){
    const retry=retryAt(s,inputs,review[time])
    assert.ok(retry,'retry at '+time)
    assert.equal(retry.state.battle.duty.boarding,status)
    assert.deepEqual(retry.inputs,inputs.filter(([t])=>t<time))
    if(time===180)assert.equal(order(retry.state,'takePilot'),true)
    advance(retry.state,315)
    order(retry.state,'speed',16)
    advance(retry.state,s.time)
    assert.deepEqual(retry.state,s)
  }
})

test('leaving on the final boarding tick cancels the pilot and replays the cancellation',()=>{
  const {s,inputs}=relief()
  assert.equal(order(s,'takePilot'),true)
  record(inputs,s,'takePilot')
  advance(s,314)
  order(s,'speed',16)
  record(inputs,s,'speed',16)
  advance(s,315)
  assert.equal(s.battle.duty.boarding,'cancelled')
  assert.equal(s.battle.traffic.main.hold,210)
  save(s,inputs)
})

import {pilotOutlook,stationReview} from './station-review.js'
test('station comparison quotes direct clear-water times without changing orders or knowing the pilot transfer',()=>{
  const {s}=relief()
  const before=structuredClone(s)
  assert.deepEqual(pilotOutlook(s,false),{now:1371,later:1308})
  assert.deepEqual(pilotOutlook(s,true),{now:1062,later:1197})
  assert.match(stationReview(s).html,/22:51.*21:48.*17:42.*19:57/)
  assert.deepEqual(s,before)
  for(const outer of [false,true]){
    const trial=structuredClone(s)
    order(trial,'takePilot')
    advance(trial,315)
    if(!outer)order(trial,'divert')
    order(trial,'speed',16)
    advance(trial,trial.deadline)
    assert.equal(trial.result,'win')
    assert.equal(trial.time,pilotOutlook(s,outer).later)
  }
})

test('boarding finishes before Auto turns toward the previewed passage',()=>{
  const s=startEncounter(2956640937,false,0,true,'ocean112','auto')
  order(s,'speed',16)
  advance(s,60)
  order(s,'speed',0)
  advance(s,180)
  const before=structuredClone(s)
  assert.equal(pilotOutlook(s,true,16).later,1239)
  assert.deepEqual(s,before)
  order(s,'takePilot')
  advance(s,315)
  order(s,'divert')
  order(s,'speed',16)
  advance(s,s.deadline)
  assert.equal(s.result,'win')
  assert.equal(s.time,1239)
})

test('the comparison prices cooling on both departure times and preserves the 16 kn replay estimate',()=>{
  const {s,inputs}=relief()
  const before=structuredClone(s)
  const cruise=pilotOutlook(s,true,16)
  const faster=pilotOutlook(s,true,18)
  assert.ok(faster.now>cruise.now&&faster.later>cruise.later)
  assert.equal(pilotOutlook(s,true,24).later,undefined)
  assert.deepEqual(s,before)
  const {review}=save(s,inputs)
  assert.deepEqual(review[180].pilotBaseline,[pilotOutlook(s,false),cruise])
  assert.equal(review[179].pilotBaseline,undefined)
})
