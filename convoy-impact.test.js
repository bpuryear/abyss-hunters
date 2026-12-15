import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {convoyImpact} from './convoy-impact.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle} from './single-check.js'

function patrol(seed,time){
  const s=startEncounter(seed,false,0,true,'ocean112')
  while(s.time<time&&!s.result)step(s)
  assert.equal(s.time,time)
  return s
}

test('a yield ends without deciding whether Fjord will arrive on time',()=>{
  const s=patrol(63,332)
  const before=convoyImpact(s)
  assert.match(before,/by 11:00/)
  assert.match(before,/East 12 → 210 s · West 210 → 12 s/)
  assert.equal(s.battle.convoy.members[0].job,'Yielding')
  step(s)
  assert.equal(s.battle.convoy.members[0].job,'Independent')
  assert.equal(convoyImpact(s),before)
  while(s.time<660&&!s.result)step(s)
  assert.equal(convoyImpact(s),before)
  step(s)
  assert.match(convoyImpact(s),/missed 11:00.*unchanged.*\nEast 12 s · West 210 s/)
  const restored=decodeBattle(encodeBattle(s,[[0,'ocean112',0]])).state
  assert.equal(convoyImpact(restored),convoyImpact(s))
})

test('a standard solo arrival has no deadline condition and swaps the posted times',()=>{
  const s=patrol(1,332)
  assert.doesNotMatch(convoyImpact(s),/by |11:00/)
  while(s.time<661&&!s.result)step(s)
  assert.match(convoyImpact(s),/Holds swapped.*\nEast 210 s · West 12 s/)
})

test('a timely watch arrival reverses the long East hold',()=>{
  assert.match(convoyImpact(patrol(303,661)),/Holds swapped.*\nEast 12 s · West 210 s/)
})

test('an active hold overrides an anticipated change and an actual crossing takes priority',()=>{
  const s=patrol(63,332),b=s.battle
  b.plan.seconds=3
  assert.match(convoyImpact(s),/protected/)
  const {x,y}=b.traffic.alternate
  Object.assign(b.convoy.members[1],{x,y})
  assert.match(convoyImpact(s),/protected/)
  assert.ok(order(s,'divert'))
  assert.equal(convoyImpact(s),'Bergen in West · Hold blocked.')
})

test('title departure and unrelated patrols cannot advertise a pilot transfer',()=>{
  assert.match(convoyImpact(patrol(1987,332)),/^Bergen now sets the pace.*No convoy in West\.$/)
  assert.equal(convoyImpact({}),'')
})

test('live traffic copy follows selection while the convoy stays put',()=>{
  const s=patrol(1987,6),b=s.battle
  assert.equal(convoyImpact(s),'Alternate · No convoy in West.')
  assert.ok(order(s,'divert'))
  assert.equal(convoyImpact(s),'West selected · No convoy in circle.')
  b.plan.seconds=3
  assert.match(convoyImpact(s),/resets your West hold/)
  const {x,y}=b.traffic.alternate
  Object.assign(b.convoy.members[1],{x,y})
  assert.equal(convoyImpact(s),'Bergen in West · Hold blocked.')
  assert.ok(order(s,'divert'))
  assert.equal(convoyImpact(s),'Alternate · Bergen in West.')
})

test('transfer events give the previous and current hold for both exits exactly once',()=>{
  for(const [seed,text] of [[303,'East 210 → 12 s · West 12 → 210 s'],[1,'East 12 → 210 s · West 210 → 12 s']]){
    const s=patrol(seed,0)
    while(!s.battle.transfer&&s.time<661)step(s)
    assert.equal(reviewFrame(s).pilotChange,'Fjord arrived · Pilot moved · '+text)
    step(s)
    assert.equal(reviewFrame(s).pilotChange,undefined)
  }
})

test('regional chart reports the actual separation and pilot change only when public',()=>{
  const s=startEncounter(7,false,0,true,'ocean197-2','manual')
  const advance=t=>{
    while(s.time<t&&!s.result)step(s)
    assert.equal(s.time,t)
  }
  advance(59)
  assert.doesNotMatch(s.log.join(' '),/Berth|pilot/)
  advance(60)
  assert.match(s.log[0],/Bergen · Berth closed/)
  advance(118)
  assert.doesNotMatch(convoyImpact(s),/Fjord|pilot/i)
  advance(119)
  assert.equal(convoyImpact(s),'Current waits · East 210 s · West 12 s\nIf Fjord reaches the pilot alone\nEast 12 s · West 210 s')
  assert.doesNotMatch(s.log.join(' '),/reopened/)
  advance(181)
  assert.match(s.log[0],/Bergen · Berth reopened/)
  advance(558)
  assert.equal(s.battle.transfer,undefined)
  advance(559)
  assert.equal(convoyImpact(s),'Pilot moved · East 12 s · West 210 s')
  assert.deepEqual([s.targetHeading,s.targetSpeed,s.targetDepth],[36,9,38])
})

test('a captain’s private priority changes no public estimate before the decision',()=>{
  const s=startEncounter(5,false,0,true,'ocean199-2','manual')
  while(s.time<119&&!s.result)step(s)
  assert.equal(s.time,119)
  const schedule=structuredClone(s)
  schedule.battle.convoy.priority='schedule'
  assert.equal(convoyImpact(s),convoyImpact(schedule))
  assert.equal(convoyImpact(s),'West exit · No convoy inside.')
  step(s)
  step(schedule)
  assert.equal(convoyImpact(s),'Current waits · East 210 s · West 12 s')
  assert.equal(convoyImpact(schedule),'Current waits · East 210 s · West 12 s\nIf Fjord reaches the pilot alone\nEast 12 s · West 210 s')
  assert.equal(s.log[0],'Fjord waits for Bergen. Pilot appointment at risk.')
  assert.match(schedule.log[0],/Fjord leaves/)
})
