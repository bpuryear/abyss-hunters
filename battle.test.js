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
  Object.assign(s.battle.own,{helm:1,drive:1,water:300})
  run(s,600)
  assert.equal(s.result,'loss')
  assert.equal(s.hull,0)
  const c=advance(s.battle.c,0,{win:false,hull:95,ammo:4,repairs:1,systems:{...s.battle.own,water:100}})
  assert.equal(sortie(c,0).battle.own.water,100)
  assert.equal(sortie(advance(c,null,null),0).battle.own.water,0)
})
test('a sinking alone cannot secure the sector',()=>{
  const s=begin()
  while(!s.result){order(s,'fire');step(s)}
  assert.equal(s.result,'loss')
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
test('Rime is winnable while both crews remain afloat',()=>{
  const s=begin()
  order(s,'guide')
  run(s,600)
  assert.equal(s.result,'win')
  assert.equal(s.progress,1)
  assert(!s.battle.sunk)
  assert.equal(s.battle.ammo,6)
})
test('manual heading overrides steering and the forecast never changes a route',()=>{
  const s=begin()
  order(s,'guide')
  assert(s.battle.guided)
  const copy=structuredClone(s)
  forecast(s)
  assert.deepEqual(s,copy)
  order(s,'heading',98)
  step(s)
  assert.equal(s.targetHeading,98)
  assert(!s.battle.guided)
})
test('a continuous hold survives reload and rejects a moved goal',()=>{
  const s=begin()
  order(s,'guide')
  run(s,120)
  const db={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  assert(s.battle.plan.seconds>0)
  assert(savePatrol(s,db))
  const resumed=loadPatrol(db).state
  run(s,600);run(resumed,600)
  assert.deepEqual(s,resumed)
  const moved=loadPatrol(db).state
  moved.goal.y+=1000
  assert(!savePatrol(moved,db))
})
test('projected entry respects a sluggish helm and station braking',()=>{
  const s=begin()
  s.battle.enemyAt=700
  s.battle.own.helm=1
  order(s,'guide')
  const path=forecast(s)
  assert.ok(path.arrival>0)
  run(s,path.arrival-1)
  assert.equal(s.battle.plan.seconds,0)
  step(s)
  assert.equal(s.battle.plan.seconds,1)
  step(s)
  assert.equal(s.targetSpeed,0)
})
test('a 0.4 circle checkpoint still resumes with its original win condition',()=>{
  const s=begin()
  const db={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  delete s.battle.plan
  delete s.battle.guided
  delete s.battle.version
  s.deadline=600
  s.goal={x:200,y:500,radius:1450,name:'Rime'}
  assert(savePatrol(s,db))
  const old=loadPatrol(db).state
  while(!old.result){order(old,'fire');step(old)}
  assert.equal(old.result,'win')
})
