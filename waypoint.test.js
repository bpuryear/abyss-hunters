import test from 'node:test'
import assert from 'node:assert/strict'
import {create,forecast,order,step} from './sim.js'
import {startEncounter} from './planner.js'

test('only Single accepts a bounded integer waypoint and copies its coordinates',()=>{
  assert.equal(order(create(),'waypoint',[20,300]),false)
  const s=startEncounter(1987),point=[20000,-20000]
  assert.ok(order(s,'waypoint',point))
  point[0]=1
  assert.deepEqual(s.battle.waypoint,{x:20000,y:-20000})
  const before=structuredClone(s)
  for(const v of [undefined,'',{},[],Array(2),[1],[1,2,3],[1.5,2],[1,'2'],[1,NaN],[-20001,0],[0,20001]]){
    assert.equal(order(s,'waypoint',v),false)
    assert.deepEqual(s,before)
  }
  assert.equal(forecast(s).waypointArrival,undefined)
})

test('stop and resume retain a waypoint and handoff preserves the new speed',()=>{
  const s=startEncounter(1987)
  order(s,'waypoint',[200,350])
  assert.equal(s.targetSpeed,16)
  order(s,'speed',0)
  for(let i=0;i<20;i++)step(s)
  assert.equal(s.speed,0)
  assert.ok(s.battle.waypoint)
  assert.equal(forecast(s).waypointArrival,undefined)
  order(s,'speed',20)
  const before=structuredClone(s),p=forecast(s)
  assert.deepEqual(s,before)
  assert.ok(p.waypointArrival>0&&p.waypointArrival<55)
  for(let i=1;i<=p.waypointArrival;i++){
    assert.ok(s.battle.waypoint)
    step(s)
    if(i%5===0){
      const point=p.points.find(v=>v.t===i)
      assert.equal(point.x,s.x)
      assert.equal(point.y,s.y)
    }
  }
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.battle.waypointClosing,undefined)
  assert.equal(s.battle.guided,true)
  assert.equal(s.targetSpeed,20)
  assert.ok(Math.hypot(s.x-200,s.y-350)<=60)
  assert.equal(forecast(s).arrival,p.arrival-p.waypointArrival)
})

test('a tight turn passes the closest point once without orbiting',()=>{
  const s=startEncounter(1987)
  order(s,'waypoint',[200,0])
  const p=forecast(s)
  assert.ok(p.wideBy>60)
  assert.ok(p.waypointArrival>1&&p.waypointArrival<75)
  let previous=200
  for(let i=1;i<=p.waypointArrival;i++){
    step(s)
    const d=Math.hypot(s.x-200,s.y)
    assert.ok(d>60)
    if(i<p.waypointArrival)assert.ok(d<previous&&s.battle.waypoint)
    else assert.ok(d>=previous&&!s.battle.waypoint)
    previous=d
  }
  assert.equal(s.battle.guided,true)
})

test('manual steering, guide release, direct and alternate route clear the mark',()=>{
  for(const [key,value,guided] of [['heading',120,false],['guide',undefined,false],
    ['waypoint',null,true],['divert',undefined,true]]){
    const s=startEncounter(1987)
    order(s,'speed',24)
    order(s,'waypoint',[200,350])
    assert.equal(s.targetSpeed,24)
    step(s)
    order(s,'speed',9)
    order(s,key,value)
    assert.equal(s.battle.waypoint,undefined)
    assert.equal(s.battle.waypointClosing,undefined)
    assert.equal(s.battle.guided,guided)
    assert.equal(s.targetSpeed,key==='divert'?16:9)
    assert.equal(s.battle.traffic.diverted,key==='divert')
  }
})

test('initially receding mark survives the opening turn and near mark hands off immediately',()=>{
  const s=startEncounter(1987)
  order(s,'waypoint',[-100,-20])
  step(s)
  assert.ok(s.battle.waypoint)
  order(s,'waypoint',[0,0])
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.battle.guided,true)
})

import {encodeBattle,decodeBattle} from './single-check.js'

test('an interrupted turn restores its approach, handoff tick and eventual direct route',()=>{
  const s=startEncounter(1987),inputs=[[0,'waypoint',[200,350]]]
  order(s,'waypoint',inputs[0][2])
  for(let i=0;i<20;i++)step(s)
  const restored=decodeBattle(encodeBattle(s,inputs)).state
  assert.ok(restored.battle.waypointClosing)
  for(let i=20;i<60;i++){
    step(s)
    step(restored)
    assert.deepEqual(s,restored)
  }
  assert.match(s.log.join(' '),/W1 reached/)
  assert.equal(s.battle.waypoint,undefined)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  for(const point of [[1],[20001,2],['1',2],{},true])
    assert.throws(()=>encodeBattle(startEncounter(1987),[[0,'waypoint',point]]))
})
