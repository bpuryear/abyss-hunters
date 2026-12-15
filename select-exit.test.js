import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {comparePassages} from './passage-review.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth]

for(const mode of ['ocean166-0','ocean172-3']){
  test(mode+' exit selection releases W1 and keeps all three orders through replay',()=>{
    const s=startEncounter(1987,false,0,true,mode,'manual')
    const inputs=[[0,mode,0,'manual']]
    const issue=(key,value)=>{
      const accepted=order(s,key,value)
      record(inputs,s,key,value)
      return accepted
    }
    assert.ok(issue('waypoint',[Math.round(s.x)+1200,Math.round(s.y)+1800,'stop']))
    issue('speed',7)
    issue('depth',52)
    step(s)
    respond(s)
    assert.equal(s.battle.guided,true)
    const before=helm(s)
    assert.ok(issue('selectExit'))
    assert.deepEqual(s.goal,s.battle.traffic.alternate)
    assert.equal(s.battle.guided,false)
    assert.equal(s.battle.waypoint,undefined)
    assert.equal(s.battle.waypointClosing,undefined)
    assert.deepEqual(helm(s),before)
    step(s)
    respond(s)
    assert.deepEqual(helm(s),before)
    issue('heading',213)
    issue('speed',0)
    assert.ok(issue('selectExit'))
    assert.deepEqual(s.goal,s.battle.traffic.main)
    assert.equal(s.battle.guided,false)
    assert.deepEqual(helm(s),[213,0,52])
    const restored=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(restored.inputs,inputs)
    assert.deepEqual(restored.state,s)
  })
}

test('recorded divert still engages Auto helm and increases low speed orders',()=>{
  const mode='ocean172-0'
  const s=startEncounter(1987,false,0,true,mode,'manual')
  order(s,'speed',4)
  assert.ok(order(s,'divert'))
  assert.equal(s.battle.guided,true)
  assert.equal(s.targetSpeed,16)
  assert.deepEqual(s.goal,s.battle.traffic.alternate)
  const inputs=[[0,mode,0,'manual'],[0,'speed',4],[0,'divert',null]]
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
})

test('exit selection rejects older departures and malformed journal orders',()=>{
  for(const [mode,value] of [['ocean165-0',null],['ocean172-0',1]]){
    const s=startEncounter(1987,false,0,true,mode,'manual')
    const before=structuredClone(s)
    assert.equal(order(s,'selectExit',value),false)
    assert.deepEqual(s,before)
    const inputs=[[0,mode,0,'manual'],[0,'selectExit',value]]
    assert.throws(()=>encodeBattle(s,inputs),/did not replay exactly/)
  }
})

test('comparing regional exits leaves the live boat and projected course unchanged',()=>{
  for(const region of [0,1,2,3]){
    const s=startEncounter(1987,false,0,true,'ocean172-'+region,'manual')
    order(s,'heading',213)
    order(s,'speed',7)
    order(s,'depth',52)
    const before=structuredClone(s)
    const review=comparePassages(s)
    assert.deepEqual(s,before)
    assert.equal(review.auto,undefined)
    assert.equal(review.heading,213)
    assert.equal(review.speed,7)
    assert.notEqual(review.current.lane.title,review.alternate.lane.title)
    assert.ok(review.current.projection.points.length)
    assert.deepEqual(review.alternate.projection.points,review.current.projection.points)
  }
})

test('Sealed watch journals distinguish a legacy diversion from a manual selection',()=>{
  const s=startEncounter(15,false,0,true,'ocean112','manual')
  const inputs=[[0,'ocean112',0,'manual']]
  const issue=(key,value)=>{
    assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('divert')
  assert.equal(s.battle.guided,true)
  assert.equal(s.targetSpeed,16)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  step(s)
  respond(s)
  const before=helm(s)
  issue('selectExit')
  assert.deepEqual(helm(s),before)
  assert.equal(s.battle.guided,false)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
})
