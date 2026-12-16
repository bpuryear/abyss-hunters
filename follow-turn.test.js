import test from 'node:test'
import assert from 'node:assert/strict'
import {followTurn} from './follow-turn.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

test('follow yaw crosses north in both directions, then settles without overshoot',()=>{
  for(const sign of [-1,1]){
    const camera=followTurn()
    for(let time=0;time<=12;time++){
      const heading=(360+sign*(time*2-8))%360
      camera.sample({heading,time})
      const yaw=camera.offset(time,1)
      assert.ok(Math.abs(yaw)<=14*Math.PI/180)
      if(time)assert.ok(sign*yaw>0)
      camera.sample({heading,time})
      assert.equal(camera.offset(time,1),yaw)
    }
    for(let time=13;time<=24;time++){
      const before=camera.offset(time-1,1)
      camera.sample({heading:(360+sign*16)%360,time})
      assert.equal(camera.offset(time,0),before)
      const after=camera.offset(time,1)
      assert.ok(Math.abs(after)<=Math.abs(before))
      assert.ok(Math.abs(camera.offset(time,.5)-(before+after)/2)<1e-12)
    }
    assert.equal(camera.offset(24,1),0)
  }
})

test('gaps, rewinds and new games cannot inherit a turn',()=>{
  const camera=followTurn()
  for(const time of [0,1,2,20,21,8,9]){
    camera.sample({time,heading:time*2})
    assert.equal(camera.offset(time,1)===0,[0,20,8].includes(time))
  }
  camera.reset()
  assert.equal(camera.offset(9,1),0)
})

test('continuous, compressed and restored turns use the same displayed pose through a reversal',()=>{
  const {state:s,inputs}=decodeBattle('[103,1987,0,[[0,"ocean207-2",0,"manual"]],1194761262]')
  const camera=followTurn()
  camera.sample(s)
  for(const heading of [126,0]){
    order(s,'heading',heading)
    inputs.push([s.time,'heading',heading])
    for(let n=0;n<32;n++){
      step(s)
      respond(s)
      camera.sample(s)
    }
    const restored=followTurn()
    for(const pose of decodeBattle(encodeBattle(s,inputs)).course)restored.sample(pose)
    for(const phase of [0,.3,.8,1])assert.equal(restored.offset(s.time,phase),camera.offset(s.time,phase))
    assert.equal(Math.sign(camera.offset(s.time,1)),heading?1:-1)
  }
})
