import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre,assemble} from './breakwater.js'
import {order,sortie,step,forecast} from './sim.js'
import {savePatrol,loadPatrol} from './save.js'
const store=()=>({getItem(k){return this[k]},setItem(k,v){this[k]=v}})
function run(){
  const s=sortie(newTheatre(1943,0),0)
  order(s,'speed',28)
  return s
}
function advance(s,n){
  for(let i=0;i<n;i++)step(s)
}
test('projection predicts the exact thermal event and track without changing state',()=>{
  const s=run(), before=structuredClone(s), p=forecast(s)
  assert.deepEqual(s,before)
  assert.equal(p.trip,43)
  advance(s,p.trip-1)
  assert.equal(s.battle.drive.trips,0)
  assert.equal(forecast(s).trip,1)
  step(s)
  assert.deepEqual(s.battle.drive,{heat:100,cooldown:60,trips:1})
  assert.match(s.log[0],/overheated/)
  advance(s,17)
  assert.equal(s.speed,8)
  const point=p.points.find(x=>x.t===60)
  assert.deepEqual(point,{x:s.x,y:s.y,t:s.time})
})
test('cooldown survives reload and resumes the current order, subject to faults',()=>{
  const s=run(),memory=store()
  advance(s,53)
  assert(savePatrol(s,memory))
  const saved=loadPatrol(memory).state
  assert.deepEqual(saved,s)
  advance(saved,50)
  assert.equal(saved.battle.drive.cooldown,0)
  assert.equal(saved.targetSpeed,28)
  assert.match(saved.log[0],/ready/)
  saved.battle.own.drive=1
  advance(saved,10)
  assert.equal(saved.speed,5)
  saved.battle.own.drive=0
  step(saved)
  assert.equal(saved.speed,5.5)
})
test('cruise avoids overheating even when ordered a second before the trip',()=>{
  const s=run()
  advance(s,42)
  order(s,'speed',16)
  assert.equal(forecast(s).trip,undefined)
  advance(s,80)
  assert.deepEqual(s.battle.drive,{heat:0,cooldown:0,trips:0})
})
test('reject invalid drive snapshots and preserve pre-heat patrol rules',()=>{
  const s=run(),memory=store()
  for(const fields of [{heat:-1},{heat:100},{trips:1.2},{cooldown:61},{cooldown:23,trips:1},{heat:Infinity}]){
    const bad=structuredClone(s)
    Object.assign(bad.battle.drive,fields)
    assert(!savePatrol(bad,memory))
  }
  assemble(s,false,6)
  assert(s.battle.weather)
  assert.equal(s.battle.drive,undefined)
  advance(s,65)
  assert.equal(s.speed,28)
  assert(savePatrol(s,memory))
  assert.deepEqual(loadPatrol(memory).state,s)
  s.battle.drive=run().battle.drive
  assert(!savePatrol(s,memory))
})
