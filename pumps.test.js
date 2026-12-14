import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {forecast,order,sortie,step} from './sim.js'
import {condition,waterFlow,unsafeRepair,tickIntegrity} from './integrity.js'
import {savePatrol,loadPatrol} from './save.js'

function damaged(){
  const s=sortie(newTheatre(1943,0),0)
  while(s.time<90)step(s)
  assert.ok(condition(s.battle.own).flooding)
  return s
}
const storage=()=>({getItem(k){return this[k]},setItem(k,v){this[k]=v}})
test('Pumping trades speed for falling water, preserving kit, speed order and forecast',()=>{
  const s=damaged(),normal=structuredClone(s)
  s.repairs=0
  assert.ok(order(s,'pump'))
  const before=structuredClone(s)
  const path=forecast(s)
  assert.deepEqual(s,before)
  for(let i=0;i<20;i++){step(s);step(normal)}
  assert.equal(s.x,path.points[3].x)
  assert.equal(s.y,path.points[3].y)
  assert.equal(s.speed,4)
  assert.equal(s.battle.own.water,0)
  assert.ok(normal.battle.own.water>before.battle.own.water)
  assert.equal(s.targetSpeed,normal.targetSpeed)
  assert.ok(condition(s.battle.own).flooding)
  assert.equal(s.repairs,0)
  assert.ok(order(s,'pump'))
  step(s)
  assert.ok(s.speed>4&&s.battle.own.water>0)
})
test('Two marks balance, three still rise and overwhelming flooding still ends the patrol',()=>{
  const s=damaged(),m=s.battle.own
  Object.assign(m,{drive:1,helm:1,trim:0,water:110})
  assert.equal(waterFlow(m,false,true),0)
  m.trim=1
  assert.equal(waterFlow(m,false,true),7)
  m.water=598
  order(s,'pump')
  step(s)
  assert.equal(s.result,'loss')
})
test('Pump state resumes exactly, repairs take the crew and stop pumping',()=>{
  const s=damaged(),store=storage()
  order(s,'pump')
  assert.ok(savePatrol(s,store))
  const copy=loadPatrol(store).state
  assert.deepEqual(copy,s)
  for(let i=0;i<10;i++){step(s);step(copy)}
  assert.deepEqual(copy,s)
  order(copy,'repair')
  assert.equal(copy.battle.pumping,undefined)
  assert.equal(order(copy,'pump'),false)
  assert.equal(copy.repairs,1)
  assert.ok(savePatrol(copy,store))
  copy.battle.pumping=true
  assert.ok(!savePatrol(copy,store))
})
test('Intact boat rejects pump order and inconsistent snapshots',()=>{
  const s=sortie(newTheatre(1943,0),0)
  assert.equal(order(s,'pump'),false)
  for(const value of [true,'false',2]){
    s.battle.pumping=value
    assert.ok(!savePatrol(s,storage()))
  }
})

test('Repair warning matches the final tick flooding boundary',()=>{
  for(const water of [539,540,541]){
    const m={drive:1,helm:1,trim:0,water,work:0}
    const risk=unsafeRepair(m)
    for(let i=0;i<60;i++)tickIntegrity(m,true)
    assert.equal(condition(m).lost,risk)
    assert.equal(risk,water>=540)
  }
})
