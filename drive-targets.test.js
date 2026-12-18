import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {respond} from './combat-watch.js'
import {patchWater} from './damage-sheet.js'
import {setWater} from './integrity.js'
import {patchOffer} from './patch.js'
import {order,step} from './sim.js'
import {speedLimit} from './speed-limit.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}

function driveHit(){
  const s=startCareerPatrol('raider',false,7)
  assert.ok(order(s,'survey','Sonar'))
  advance(s,12)
  s.battle.selected='C05'
  assert.ok(order(s,'prepare','single'))
  advance(s,36)
  assert.ok(order(s,'fire'))
  advance(s,133)
  assert.ok(order(s,'survey','Sonar'))
  advance(s,143)
  assert.equal(patchOffer(s).key,'drive')
  return s
}

function compare(s,expected){
  const patch=structuredClone(s),skip=structuredClone(s)
  const speed=patchWater(s,patchOffer(s)).speed
  for(const [state,key] of [[patch,'patch'],[skip,'declinePatch']]){
    assert.ok(order(state,key))
    respond(state)
    advance(state,s.time+30)
    assert.equal(state.targetSpeed,s.targetSpeed)
  }
  const target=state=>Math.min(state.targetSpeed,speedLimit(state).max)
  assert.deepEqual(speed,{patch:target(patch),skip:target(skip)})
  assert.deepEqual(speed,expected)
  return patch
}

test('Drive patch restores the 9 kn target at completion and acceleration starts one second later',()=>{
  const s=driveHit()
  const patch=compare(s,{patch:9,skip:5})
  assert.equal(patch.speed,4)
  advance(patch,s.time+31)
  assert.equal(patch.speed,4.5)
})

test('cooling limits the restored target only while it remains active after the patch',()=>{
  const s=driveHit()
  for(const cooldown of [31,30]){
    s.battle.drive={cooldown,heat:100*cooldown/60,trips:1}
    compare(s,{patch:cooldown===31?8:9,skip:5})
  }
})

test('stabilizing a failed Drive leaves a speed restriction',()=>{
  const s=driveHit()
  s.battle.own.drive=2
  compare(s,{patch:5,skip:5})
})

test('only Skip keeps the pump limit',()=>{
  const s=driveHit()
  assert.ok(order(s,'pump'))
  compare(s,{patch:9,skip:4})
})

test('both choices honor a lower speed order',()=>{
  const s=driveHit()
  order(s,'speed',3)
  assert.equal(s.targetSpeed,3)
  compare(s,{patch:3,skip:3})
})

test('water accumulated during the patch can limit the restored target',()=>{
  const s=driveHit()
  setWater(s.battle.own,210)
  compare(s,{patch:8,skip:5})
})

test('guidance and non-drive decisions keep the water forecast without a manual speed promise',()=>{
  const s=driveHit()
  s.battle.guided=true
  assert.equal(patchWater(s,patchOffer(s)).speed,undefined)
  s.battle.guided=false
  s.battle.own.latest='helm'
  s.battle.own.helm=1
  assert.equal(patchWater(s,patchOffer(s)).speed,undefined)
})
