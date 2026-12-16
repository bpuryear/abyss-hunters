import test from 'node:test'
import assert from 'node:assert/strict'
import {closestPass} from './chart-measure.js'
import {liveForecast} from './live-forecast.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {decodeBattle} from './single-check.js'

test('closest pass includes now, interpolates the first leg and uses a short final leg',()=>{
  const origin={x:0,y:0,time:100}
  const points=[{x:10,y:0,t:5},{x:10,y:6,t:8}]
  assert.deepEqual(closestPass(origin,points,{x:-3,y:4}),{t:0,metres:5,until:8})
  assert.deepEqual(closestPass(origin,points,{x:4,y:2}),{t:2,metres:2,until:8})
  assert.deepEqual(closestPass(origin,points,{x:14,y:4}),{t:7,metres:4,until:8})
  assert.deepEqual(closestPass(origin,points,{x:10,y:12}),{t:8,metres:6,until:8})
})

test('a stationary leg and a repeat visit keep the earliest equally close pass',()=>{
  const origin={x:0,y:0}
  const points=[{x:0,y:0,t:5},{x:10,y:0,t:10},{x:0,y:0,t:15}]
  assert.deepEqual(closestPass(origin,points,{x:0,y:2}),{t:0,metres:2,until:15})
  assert.deepEqual(closestPass(origin,points,{x:6,y:3}),{t:8,metres:3,until:15})
})

for(const mode of ['straight','turn','drift']){
  test('marked end of the published track agrees with live movement · '+mode,()=>{
    const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
    if(mode==='turn')order(s,'heading',196)
    if(mode==='drift'){
      order(s,'speed',0)
      for(let i=0;i<25;i++)step(s)
      assert.equal(s.speed,0)
    }
    const before=structuredClone(s)
    const {points}=liveForecast(s)
    const live=structuredClone(s)
    for(let i=0;i<360;i++)step(live)
    assert.equal(live.time,s.time+360)
    const end={x:live.x,y:live.y}
    assert.ok(Math.hypot(end.x-s.x,end.y-s.y)>100)
    const pass=closestPass(s,points,end)
    assert.equal(pass.until,360)
    assert.equal(pass.t,360)
    assert.ok(pass.metres<1e-6)
    assert.deepEqual(s,before)
  })
}

test('gale loss truncates the estimate at the last surviving second',()=>{
  const {state:s}=decodeBattle('[103,2,380,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],3456697376]')
  const {points}=liveForecast(s)
  const live=structuredClone(s)
  for(let i=0;i<42;i++)step(live)
  assert.ok(!live.result)
  assert.deepEqual(points.at(-1),{x:live.x,y:live.y,t:42})
  step(live)
  assert.ok(live.result)
  assert.equal(live.time-s.time,43)
  const pass=closestPass(s,points,{x:live.x,y:live.y})
  assert.equal(pass.until,42)
  assert.equal(pass.t,42)
  assert.ok(pass.metres>0)
})
