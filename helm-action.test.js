import test from 'node:test'
import assert from 'node:assert/strict'
import {manualOrders} from './helm-action.js'
import {stationWatch} from './command-watch.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function watch(seed,time=60){
  const s=startEncounter(seed,false,0,true,'ocean112','manual')
  while(s.time<time&&!s.result)step(s)
  return s
}

test('current orders predict the station check without altering orders or disclosing sealed dispatch',()=>{
  assert.equal(manualOrders(watch(1)),false)
  for(const n of [3,6]){
    const s=watch(n,59)
    assert.ok(manualOrders(s))
    assert.equal(stationWatch(s),undefined)
    step(s)
    const copy=structuredClone(s)
    const a=stationWatch(s)
    assert.deepEqual(s,copy)
    while(s.time<180&&!s.result)step(s)
    assert.equal(!!s.battle.secured,a.passes)
  }
})

test('resume with W1 keeps the waypoint, release clears it and retains the actual order',()=>{
  const s=watch(9,179)
  order(s,'handover')
  order(s,'waypoint',[1400,-500,'stop'])
  step(s)
  order(s,'speed',0)
  order(s,'speed',16)
  assert.ok(s.battle.waypoint.stop)
  const t=structuredClone(s)
  order(t,'guide')
  assert.ok(!t.battle.waypoint&&!t.battle.guided)
  assert.equal(Math.round(t.targetHeading),142)
  assert.equal(t.targetSpeed,16)
  while(s.time<413)step(s)
  assert.equal(s.speed,0)
  assert.ok(!s.battle.waypoint&&!s.battle.guided)
})

test('manual exit selection respects higher orders and remains locked during repairs',()=>{
  const s=watch(9,179)
  order(s,'speed',20)
  assert.ok(order(s,'selectExit'))
  assert.equal(s.targetSpeed,20)
  s.hull=80
  order(s,'repair')
  const before=structuredClone(s)
  assert.equal(order(s,'selectExit'),false)
  assert.deepEqual(s,before)
})
