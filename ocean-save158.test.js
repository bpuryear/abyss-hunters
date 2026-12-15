import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {record,encodeBattle,decodeBattle,retryAt,loadBattle,saveBattle} from './single-check.js'

function advance(s,until){
  while(!s.result&&s.time<until){
    step(s)
    if(!s.result)respond(s)
  }
}

for(const outer of [false,true])test('Open ocean v20 restores depth changes and replays a branch on '+(outer?'Outer':'North'),()=>{
  const s=startEncounter(197,outer,0,true,'ocean158','auto')
  const inputs=[[0,'ocean158',Number(outer),'auto']]
  assert.ok(s.battle.current&&s.battle.pressure)
  assert.equal(s.battle.traffic.diverted,outer)
  const db=new Map(),storage={getItem:key=>db.get(key)??null,setItem:(key,value)=>db.set(key,value)}
  const depth=value=>{
    order(s,'depth',value)
    record(inputs,s,'depth',value)
  }
  depth(110)
  advance(s,90)
  assert.equal(s.depth,110)
  const frame=reviewFrame(s),before=encodeBattle(s,inputs)
  depth(38)
  advance(s,180)
  assert.equal(s.depth,38)
  assert.ok(saveBattle(s,inputs,undefined,storage))
  const loaded=loadBattle(storage)
  assert.equal(JSON.parse(loaded.raw)[0],20)
  assert.deepEqual(loaded.state,s)
  assert.deepEqual(loaded.inputs,inputs)
  for(const boat of [s,loaded.state])advance(boat,boat.deadline)
  assert.ok(s.result)
  assert.deepEqual(loaded.state,s)
  const retry=retryAt(s,inputs,frame)
  assert.equal(encodeBattle(retry.state,retry.inputs),before)
})

test('v20 excludes sealed watches and v15 retains the original ordinary and sealed departures',()=>{
  for(const seed of [197,6]){
    const s=startEncounter(seed,false,0,true,'ocean112','auto')
    assert.equal(s.battle.current,undefined)
    assert.equal(s.battle.pressure,undefined)
    const raw=encodeBattle(s,[[0,'ocean112',0,'auto']])
    assert.equal(JSON.parse(raw)[0],15)
    assert.deepEqual(decodeBattle(raw).state,s)
  }
  for(const [version,seed,mode] of [[20,6,'ocean158'],[15,197,'ocean158'],[20,197,'ocean112']]){
    const data=[version,seed,0,[[0,mode,0,'auto']]]
    let hash=2166136261
    for(const c of JSON.stringify(data))hash=Math.imul(hash^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...data,hash>>>0])),null)
  }
})

test('restoring a dive preserves accumulated stress and the next minute of motion',()=>{
  const s=startEncounter(1987,false,0,true,'ocean158','manual')
  const inputs=[[0,'ocean158',0,'manual']]
  order(s,'depth',200)
  record(inputs,s,'depth',200)
  advance(s,160)
  assert.ok(s.battle.pressure.load>0)
  const copy=decodeBattle(encodeBattle(s,inputs)).state
  assert.deepEqual(copy,s)
  for(const boat of [copy,s])advance(boat,220)
  assert.deepEqual(copy,s)
})
