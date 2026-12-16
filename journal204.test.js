import {resumeBrief} from './resume-brief.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,retryAt} from './single-check.js'

// Recompute the wire checksum so invalid packet tests exercise the decoder.
function packet(version,time,mode='ocean204-2',helm='manual',seed=7){
  const rows=[[0,mode,0,helm],[0,'speed',0]]
  const data=[version,seed,time,rows]
  let hash=2166136261
  for(const c of JSON.stringify(data))hash=Math.imul(hash^c.charCodeAt(0),16777619)
  return JSON.stringify([...data,hash>>>0])
}

test('extended journals are manual, automatic crew only and bound to their region',()=>{
  for(let i=0;i<4;i++){
    const raw=packet(97+i,0,'ocean204-'+i)
    const {state,inputs}=decodeBattle(raw)
    assert.equal(state.battle.relief164,i)
    assert.equal(state.battle.wake.automatic,true)
    assert.equal(state.battle.patrol204,true)
    assert.equal(state.deadline,7200)
    assert.equal(state.battle.assignmentDue,1320)
    assert.equal(encodeBattle(state,inputs),raw)
    assert.equal(decodeBattle(packet(47+i,0,'ocean204-'+i)),null)
    assert.equal(decodeBattle(packet(97+i,0,'ocean199-'+i)),null)
    assert.equal(decodeBattle(packet(93+i,0,'ocean204-'+i)),null)
  }
  for(const raw of [packet(98,0),packet(99,0,'ocean204-2','auto'),
    packet(99,0,'ocean204-2','manual',9),packet(99,7200),packet(99,Number.MAX_SAFE_INTEGER),
    packet(95,1320,'ocean199-2')])assert.equal(decodeBattle(raw),null)
  const old=packet(95,10,'ocean199-2')
  const {state,inputs}=decodeBattle(old)
  assert.equal(state.deadline,1320)
  assert.ok(!state.battle.patrol204)
  assert.equal(encodeBattle(state,inputs),old)
})

function advance(s,to){
  while(s.time<to&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,to)
  assert.equal(!!s.result,false)
}

test('local expiry leaves one continuous journal through two restarts',()=>{
  const s=startEncounter(7,false,0,true,'ocean204-2','manual')
  s.battle.wake.automatic=true
  order(s,'speed',0)
  const inputs=[[0,'ocean204-2',0,'manual'],[0,'speed',0]]
  advance(s,160)
  assert.ok(order(s,'bookExit'))
  inputs.push([160,'bookExit',null])
  advance(s,1315)
  assert.ok(order(s,'survey','Visual'))
  inputs.push([1315,'survey','Visual'])
  advance(s,1319)
  assert.ok(!s.battle.expiredAt)
  const first=decodeBattle(encodeBattle(s,inputs))
  const firstBrief=resumeBrief(first.state)
  assert.match(firstBrief.status,/Report in 8s/)
  assert.match(firstBrief.window,/East exit booked · East open · Assignment due 22:00 · Space to resume/)
  assert.deepEqual(first.state,s)
  for(const boat of [s,first.state])advance(boat,1320)
  assert.deepEqual(first.state,s)
  assert.equal(s.battle.expiredAt,1320)
  assert.equal(s.battle.observation.until,1327)
  const second=decodeBattle(encodeBattle(first.state,first.inputs))
  const secondBrief=resumeBrief(second.state)
  assert.match(secondBrief.status,/Report in 7s/)
  assert.match(secondBrief.window,/East exit booked · East open · Assignment expired · Space to resume/)
  assert.deepEqual(second.state,s)
  for(const boat of [s,second.state])advance(boat,1800)
  assert.deepEqual(second.state,s)
  assert.equal(s.battle.expiredAt,1320)
  assert.equal(s.battle.exitBooking.time,160)
  assert.deepEqual(s.battle.reports166.map(r=>r.time),[1327])
  assert.equal(s.logTimes.filter(t=>t===1320).length,1)
  const retry=retryAt({...s,result:'loss'},inputs,second.review.at(-1))
  assert.deepEqual(retry.state,first.state)
})
