import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,loadBattle,record,saveBattle} from './single-check.js'

function dive(mode){
  const s=startEncounter(1987,false,0,true,mode,'manual')
  const inputs=[[0,mode,0,'manual']]
  order(s,'depth',220)
  record(inputs,s,'depth',220)
  return {s,inputs}
}

function advance(s){
  step(s)
  if(!s.result)respond(s)
}

test('v21 journals rebuild a damaged, stressed boat and its working room ledger',()=>{
  const {s,inputs}=dive('ocean159')
  assert.deepEqual(s.battle.strain.wear,[0,0,0])
  while(!s.result&&!s.battle.own.water&&s.time<270)advance(s)
  assert.ok(s.battle.own.water>0&&!s.result)
  assert.ok(s.battle.pressure.load>0)
  assert.ok(s.battle.own.rooms.some(amount=>amount>0))
  const db=new Map(),storage={getItem:key=>db.get(key)??null,setItem:(key,value)=>db.set(key,value)}
  assert.ok(saveBattle(s,inputs,undefined,storage))
  const loaded=loadBattle(storage)
  assert.equal(JSON.parse(loaded.raw)[0],21)
  assert.deepEqual(loaded.state,s)
  assert.deepEqual(loaded.inputs,inputs)
  for(let i=0;i<15&&!s.result;i++){
    advance(s)
    advance(loaded.state)
  }
  assert.deepEqual(loaded.state,s)
  assert.notEqual(loaded.state.battle.strain.wear,s.battle.strain.wear)
})

test('v20 replay keeps the earlier global hull rules even under grounding and full stress',()=>{
  const {s,inputs}=dive('ocean158')
  while(s.time<210&&!s.result)advance(s)
  assert.equal(s.battle.strain,undefined)
  assert.equal(s.battle.pressure.load,1)
  assert.ok(s.hull<100)
  assert.equal(s.battle.own.water,0)
  const raw=encodeBattle(s,inputs)
  assert.equal(JSON.parse(raw)[0],20)
  assert.deepEqual(decodeBattle(raw).state,s)
})

test('v21 cannot claim a sealed watch or be interchanged with v20',()=>{
  for(const [version,seed,mode] of [[21,6,'ocean159'],[21,1987,'ocean158'],[20,1987,'ocean159']]){
    const data=[version,seed,0,[[0,mode,0,'manual']]]
    let hash=2166136261
    for(const c of JSON.stringify(data))hash=Math.imul(hash^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...data,hash>>>0])),null)
  }
})
