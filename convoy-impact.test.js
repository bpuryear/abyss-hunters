import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {convoyImpact} from './convoy-impact.js'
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
  assert.match(before,/North 12 → 210 s · Outer 210 → 12 s/)
  assert.equal(s.battle.convoy.members[0].job,'Yielding')
  step(s)
  assert.equal(s.battle.convoy.members[0].job,'Independent')
  assert.equal(convoyImpact(s),before)
  while(s.time<660&&!s.result)step(s)
  assert.equal(convoyImpact(s),before)
  step(s)
  assert.match(convoyImpact(s),/missed 11:00.*unchanged.*\nNorth 12 s · Outer 210 s/)
  const restored=decodeBattle(encodeBattle(s,[[0,'ocean112',0]])).state
  assert.equal(convoyImpact(restored),convoyImpact(s))
})

test('a standard solo arrival has no deadline condition and swaps the posted times',()=>{
  const s=patrol(1,332)
  assert.doesNotMatch(convoyImpact(s),/by |11:00/)
  while(s.time<661&&!s.result)step(s)
  assert.match(convoyImpact(s),/Holds swapped.*\nNorth 210 s · Outer 12 s/)
})

test('a timely watch arrival reverses the long North hold',()=>{
  assert.match(convoyImpact(patrol(303,661)),/Holds swapped.*\nNorth 12 s · Outer 210 s/)
})

test('an active hold overrides an anticipated change and an actual crossing takes priority',()=>{
  const s=patrol(63,332),b=s.battle
  b.plan.seconds=3
  assert.match(convoyImpact(s),/protected/)
  const {x,y}=b.traffic.alternate
  Object.assign(b.convoy.members[1],{x,y})
  assert.equal(convoyImpact(s),'Bergen in Outer · Outer hold resets.')
})

test('title departure and unrelated patrols cannot advertise a pilot transfer',()=>{
  assert.match(convoyImpact(patrol(1987,332)),/^Bergen now sets the pace.*Outer hold\.$/)
  assert.equal(convoyImpact({}),'')
})
