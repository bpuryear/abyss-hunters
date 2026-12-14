import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,order,step,forecast} from './sim.js'
import {newFront,advance} from './front.js'
import {savePatrol,loadPatrol} from './save.js'
import {condition} from './integrity.js'
const begin=()=>sortie(newFront(),0)
const run=(s,t)=>{while(s.time<t&&!s.result)step(s)}
test('action is immediate, outcome delayed, and the clock stays live',()=>{
  const s=begin()
  assert.ok(order(s,'fire'))
  assert.equal(s.battle.ammo,5)
  assert(!order(s,'fire'))
  run(s,s.battle.pending-1)
  assert(!condition(s.battle.foe).flooding)
  step(s)
  assert(condition(s.battle.foe).flooding)
  run(s,70)
  assert(s.battle.foe.water>0)
  assert(s.battle.own.water>0)
  assert(s.speed<=5)
})
test('a pending event survives storage and the next incident matches',()=>{
  const s=begin()
  order(s,'fire')
  const storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  assert(savePatrol(s,storage))
  const restored=loadPatrol(storage).state
  run(s,80);run(restored,80)
  assert.deepEqual(s,restored)
  s.battle.own.water=999
  assert(!savePatrol(s,storage))
})
test('crew restores the damaged drive and drains the boat',()=>{
  const s=begin()
  order(s,'fire')
  run(s,40)
  assert(s.battle.own.drive)
  order(s,'repair')
  run(s,100)
  assert.equal(s.repairs,1)
  assert.equal(s.battle.own.water,0)
  assert(!s.battle.own.drive)
})
test('faults alter both actual and projected movement',()=>{
  const s=begin()
  Object.assign(s.battle.own,{helm:1,trim:1})
  order(s,'heading',s.heading+90)
  order(s,'depth',100)
  const origin=s.heading
  const path=forecast(s)
  run(s,5)
  assert.equal(s.depth,38)
  assert(s.heading-origin<3)
  assert.equal(path.points[0].x,s.x)
})
test('unattended flooding can end a campaign and a refit removes persistent leaks',()=>{
  const s=begin()
  run(s,600)
  assert.equal(s.result,'loss')
  assert.equal(s.hull,0)
  const c=advance(s.battle.c,0,{win:false,hull:95,ammo:4,repairs:1,systems:{...s.battle.own,water:100}})
  assert.equal(sortie(c,0).battle.own.water,100)
  assert.equal(sortie(advance(c,null,null),0).battle.own.water,0)
})
test('the rival sinks before the result so the camera can stay with it',()=>{
  const s=begin()
  while(!s.result){order(s,'fire');step(s)}
  assert.equal(s.result,'win')
  assert(s.battle.sunk)
  assert(s.time-s.battle.ended>=18)
  assert(s.contacts[0].depth>38)
})
test('the opposing crew can seal a leak without resetting the clock',()=>{
  const s=begin()
  order(s,'fire')
  run(s,90)
  assert.ok(s.battle.crewSent)
  assert.ok(s.battle.foe.work>0)
  run(s,135)
  assert(!condition(s.battle.foe).flooding)
  assert.equal(s.battle.recovery,0)
})
