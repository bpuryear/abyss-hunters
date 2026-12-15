import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

// Captured in 0.109 before the new departure was introduced.
const archived='[2,1987,360,[[0,"ocean",0]],1555910433]'
const current='ocean110'
function advance(s,to){
  while(!s.result&&s.time<to){
    step(s)
    respond(s)
  }
}

test('v2 Open ocean retains the earlier convoy and packet after 06:00',()=>{
  const old=decodeBattle(archived)
  assert.ok(old)
  const s=startEncounter(1987,false,0,true,'ocean')
  advance(s,360)
  assert.deepEqual(old.state,s)
  assert.equal(encodeBattle(s,old.inputs),archived)
  assert.ok(!s.battle.ocean110&&!s.battle.civilianCrossing)
  assert.equal(s.battle.convoy.pilotAt,undefined)
  assert.equal(s.battle.convoy.splitAt,undefined)
  assert.deepEqual(s.battle.convoy.members.map(v=>v.job),['Waiting','Regrouping','Regrouping'])
})

test('v13 reconstructs the convoy split from orders and can retry either side',()=>{
  const s=startEncounter(1987,false,0,true,'ocean110')
  const inputs=[[0,current,0]]
  assert.equal(s.battle.ocean110,true)
  assert.equal(s.battle.civilianCrossing,true)
  assert.equal(s.battle.convoy.pilotAt,660)
  const frames=[reviewFrame(s)]
  while(!s.result&&s.time<360){
    advance(s,s.time+1)
    frames.push(reviewFrame(s))
  }
  assert.equal(s.time,360)
  const split=s.battle.convoy.splitAt
  assert.ok(Number.isInteger(split)&&split>0&&split<=360)
  const raw=encodeBattle(s,inputs)
  assert.deepEqual(JSON.parse(raw).slice(0,4),[13,1987,360,inputs])
  const copy=decodeBattle(raw)
  assert.deepEqual(copy.state,s)
  assert.deepEqual(copy.review,frames)
  assert.equal(encodeBattle(copy.state,copy.inputs),raw)
  advance(s,s.deadline)
  assert.ok(s.result)
  for(const t of [0,split-1,split,360]){
    const retry=retryAt(s,inputs,frames[t])
    assert.ok(retry,'retry at '+t)
    assert.equal(retry.state.time,t)
    assert.deepEqual(retry.inputs,inputs)
    assert.equal(!!retry.state.battle.convoy.splitAt,t>=split)
    advance(retry.state,360)
    assert.deepEqual(retry.state,copy.state)
  }
})

test('v13 rejects a mismatched departure even with a recomputed checksum',()=>{
  for(const [version,key] of [[13,'crossing'],[13,'exchange'],[13,'plan'],[5,current],[2,'ocean110']]){
    const packet=[version,1987,0,[[0,key,0]]]
    let check=2166136261
    for(const c of JSON.stringify(packet))check=Math.imul(check^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...packet,check>>>0])),null)
  }
})
