import test from 'node:test'
import assert from 'node:assert/strict'
import {watchHelm} from './helm-action.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function watch(seed,time=60){
  const s=startEncounter(seed,false,0,true,'ocean112','manual')
  while(s.time<time&&!s.result)step(s)
  return s
}

test('station response predicts the next command without altering orders or disclosing sealed dispatch',()=>{
  assert.equal(watchHelm(watch(1)),undefined)
  for(const n of [3,6]){
    const s=watch(n,59)
    assert.equal(watchHelm(s).station,undefined)
    step(s)
    const copy=structuredClone(s)
    const a=watchHelm(s)
    assert.deepEqual(s,copy)
    assert.equal(a.station.passes,n===3)
    order(s,a.key,a.value)
    while(s.time<180&&!s.result)step(s)
    assert.equal(!!s.battle.secured,a.station.passes)
  }
})

test('resume with W1 keeps the waypoint, release clears it and retains the actual order',()=>{
  const s=watch(9,179)
  order(s,'handover')
  order(s,'waypoint',[1400,-500,'stop'])
  step(s)
  order(s,'speed',0)
  const resume=watchHelm(s)
  assert.equal(resume.text,'Resume W1 · 16 kn')
  assert.equal(resume.detail,'Stop at W1')
  order(s,resume.key,resume.value)
  assert.ok(s.battle.waypoint.stop)
  const t=structuredClone(s)
  const release=watchHelm(t)
  assert.match(release.text,/clear W1/)
  assert.equal(release.detail,'Keep 142° · 16 kn')
  order(t,release.key,release.value)
  assert.ok(!t.battle.waypoint&&!t.battle.guided)
  assert.equal(Math.round(t.targetHeading),142)
  assert.equal(t.targetSpeed,16)
  while(s.time<413)step(s)
  assert.equal(s.speed,0)
  assert.ok(!s.battle.waypoint&&!s.battle.guided)
})

test('manual engagement respects higher orders and repairs lock helm assistance',()=>{
  const s=watch(9,179)
  order(s,'speed',20)
  assert.equal(watchHelm(s).text,'Auto North · 20 kn')
  s.hull=80
  order(s,'repair')
  assert.equal(watchHelm(s).key,undefined)
  assert.equal(watchHelm(s).detail,'Engines locked')
  s.result='loss'
  assert.equal(watchHelm(s),undefined)
})
