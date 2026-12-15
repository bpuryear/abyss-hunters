import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {reviewFrame,reviewMarkup,outcomeLine} from './review.js'
import {stationReview} from './station-review.js'

function at(seed,time){
  const s=startEncounter(seed,false,0,true,'ocean112')
  while(!s.result&&s.time<time)step(s)
  return s
}

test('station review is private until dispatch and its speed preview has no side effects',()=>{
  for(const s of [at(9,59),at(9,180),at(6,180),at(1,60)]){
    const before=structuredClone(s)
    assert.equal(stationReview(s),undefined)
    assert.equal(order(s,'handover'),false)
    assert.deepEqual(s,before)
  }
  const s=at(9,60)
  const before=structuredClone(s)
  const review=stationReview(s)
  assert.deepEqual(s,before)
  assert.equal(review.speed,16)
  assert.match(review.html,/Miss.*Set 16 kn.*Pass/s)
  order(s,'speed',review.speed)
  while(s.time<180)step(s)
  assert.equal(s.battle.secured,180)
  assert.equal(order(s,'handover'),false)
})

test('shore takes the short clearance team, preserving helm and the ability to retry',()=>{
  const s=at(9,179)
  const initial=structuredClone(s)
  const frame=reviewFrame(s)
  const inputs=[[0,'ocean112',0],[179,'handover',null]]
  assert.equal(order(s,'handover'),true)
  assert.equal(order(s,'handover'),false)
  assert.equal(s.targetSpeed,initial.targetSpeed)
  assert.equal(s.battle.guided,initial.battle.guided)
  assert.equal(stationReview(s),undefined)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  assert.throws(()=>encodeBattle(s,[...inputs,[179,'handover',null]]))
  assert.throws(()=>encodeBattle(s,[inputs[0],[179,'handover',1]]))
  order(s,'guide')
  inputs.push([179,'guide',null])
  while(!s.result&&s.time<800)step(s)
  const restored=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(restored.state,s)
  assert.equal(s.battle.transfer,undefined)
  assert.equal(s.battle.traffic.alternate.hold,210)
  while(!s.result&&s.time<s.deadline)step(s)
  assert.equal(s.time,1153)
  assert.equal(s.battle.plan.seconds,210)
  assert.equal(s.battle.duty.returned,true)
  assert.equal(s.result,'loss')
  const frames=[frame,reviewFrame(s)]
  assert.match(reviewMarkup(s,frames),/Surrendered · 02:59.*Clear · 19:13/s)
  assert.doesNotMatch(outcomeLine(s,frames),/mission complete/i)
  assert.deepEqual(retryAt(s,inputs,frame).state,initial)
})

test('giving up the watch can still end in a missed return',()=>{
  const s=at(3,179)
  assert.ok(order(s,'handover'))
  order(s,'divert')
  assert.equal(s.goal.hold,210)
  while(!s.result&&s.time<s.deadline)step(s)
  assert.equal(s.result,'loss')
  assert.equal(s.battle.plan.seconds,193)
  assert.ok(!s.battle.duty.returned)
  assert.match(reviewMarkup(s,[reviewFrame(s)]),/Best hold · 193\/210/)
})
