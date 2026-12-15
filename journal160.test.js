import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {sternAt} from './stern.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle,saveBattle,loadBattle,record} from './single-check.js'

function advance(s,until){
  while(s.time<until&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,until)
}

for(const outer of [false,true])test('v22 reconstructs the surface current and civilian tracks on '+(outer?'outer':'main')+' departures',()=>{
  const s=startEncounter(1987,outer,1,true,'ocean160','manual')
  const inputs=[[0,'ocean160',2+Number(outer),'manual']]
  const {convoy,current}=s.battle
  assert.deepEqual(convoy.flow,current.shallow)
  assert.notEqual(convoy.flow,current.shallow)
  for(const member of convoy.members){
    assert.ok(Number.isFinite(member.course))
    assert.ok(Number.isFinite(member.groundSpeed))
  }
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  order(s,'depth',150)
  record(inputs,s,'depth',150)
  advance(s,150)
  const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
  assert.ok(saveBattle(s,inputs,undefined,storage))
  const saved=loadBattle(storage)
  assert.deepEqual(JSON.parse(saved.raw).slice(0,4),[22,1987,150,inputs])
  assert.deepEqual(saved.state,s)
  assert.notEqual(saved.state.battle.convoy.flow,convoy.flow)
  convoy.members.forEach((v,i)=>{
    const restored=saved.state.battle.convoy.members[i]
    for(const age of [0,1,18.5,40])assert.deepEqual(sternAt(restored,age),sternAt(v,age))
  })
  for(const boat of [s,saved.state])advance(boat,300)
  assert.deepEqual(saved.state,s)
})

test('v21 journals retain still-water civilian motion through replay',()=>{
  const s=startEncounter(1987,false,0,true,'ocean159','auto')
  const updated=startEncounter(1987,false,0,true,'ocean160','auto')
  for(const boat of [s,updated])advance(boat,60)
  const prior=s.battle.convoy
  assert.equal(prior.flow,undefined)
  assert.equal(prior.members[0].groundSpeed,undefined)
  assert.notDeepEqual(prior.members.map(v=>[v.x,v.y]),updated.battle.convoy.members.map(v=>[v.x,v.y]))
  const raw=encodeBattle(s,[[0,'ocean159',0,'auto']])
  assert.equal(JSON.parse(raw)[0],21)
  assert.deepEqual(decodeBattle(raw).state,s)
})

test('v22 rejects sealed departures and mismatched journal modes',()=>{
  for(const [version,seed,mode] of [[22,6,'ocean160'],[22,1987,'ocean159'],[21,1987,'ocean160'],[22,1987,'ocean158']]){
    const data=[version,seed,0,[[0,mode,0,'manual']]]
    let hash=2166136261
    for(const c of JSON.stringify(data))hash=Math.imul(hash^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...data,hash>>>0])),null)
  }
})
