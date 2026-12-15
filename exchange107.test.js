import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {record,encodeBattle,decodeBattle,retryAt} from './single-check.js'

function sail(s,until){
  while(!s.result&&s.time<until){
    const time=s.time
    step(s)
    assert.equal(s.time,time+1)
    respond(s)
  }
}
function opening(seed,permit,mode='exchange'){
  const s=startEncounter(seed,false,0,true,mode,'auto')
  const inputs=[[0,mode,0,'auto']]
  sail(s,60)
  assert.equal(order(s,permit),true)
  record(inputs,s,permit)
  return {s,inputs}
}
function roundTrip(s,inputs,version=12){
  const raw=encodeBattle(s,inputs)
  assert.equal(JSON.parse(raw)[0],version)
  const copy=decodeBattle(raw)
  assert.deepEqual(copy.state,s)
  assert.deepEqual(copy.inputs,inputs)
  return copy
}
function locked(s){
  const before=structuredClone(s)
  for(const key of ['northSlot','outerSlot','divert']){
    assert.equal(order(s,key),false)
    assert.deepEqual(s,before)
  }
}

for(const [seed,north,outer] of [[70019,885,1215],[70018,1005,1095]]){
  for(const choice of ['northSlot','outerSlot']){
    test('Pilot exchange '+seed+' · '+choice+' can be changed on retry at 02:00 only',()=>{
      const {s,inputs}=opening(seed,'northSlot')
      sail(s,119)
      locked(s)
      assert.equal(s.deadline,1005)
      sail(s,120)
      const pending=roundTrip(s,inputs)
      const frame=reviewFrame(s)
      assert.ok(frame.dispatch)
      assert.equal(order(s,choice),true)
      record(inputs,s,choice)
      assert.equal(s.deadline,choice==='northSlot'?north:outer)
      assert.equal(s.battle.duty.permit,choice==='northSlot'?'north':'outer')
      assert.equal(!!s.battle.traffic.diverted,choice==='outerSlot')
      assert.equal(s.targetSpeed,16)
      assert.ok(s.battle.guided)
      assert.equal(s.battle.secured,60)
      locked(s)
      assert.deepEqual(roundTrip(s,inputs).review.at(-1),frame)
      sail(s,121)
      const committed=roundTrip(s,inputs)
      locked(s)
      sail(s,s.deadline)
      assert.ok(s.result)
      const fixed=retryAt(s,inputs,committed.review.at(-1))
      assert.deepEqual(fixed.state,committed.state)
      assert.deepEqual(fixed.inputs,inputs)
      locked(fixed.state)
      const retry=retryAt(s,inputs,frame)
      assert.deepEqual(retry.state,pending.state)
      assert.deepEqual(retry.inputs,pending.inputs)
      const other=choice==='northSlot'?'outerSlot':'northSlot'
      assert.equal(order(retry.state,other),true)
      record(retry.inputs,retry.state,other)
      assert.equal(retry.state.deadline,other==='northSlot'?north:outer)
      roundTrip(retry.state,retry.inputs)
    })
  }
}

test('Outer at 01:00 keeps Bergen duty and v11 North stays signed through 02:00',()=>{
  for(const [mode,key,version] of [['exchange','outerSlot',12],['slot','northSlot',11]]){
    const {s,inputs}=opening(70019,key,mode)
    sail(s,120)
    locked(s)
    sail(s,121)
    assert.equal(s.time,121)
    assert.equal(s.deadline,version===12?1215:1005)
    assert.equal(!!s.battle.secured,version===11)
    roundTrip(s,inputs,version)
  }
})

// Recompute the packet checksum to exercise validation beyond corruption detection.
function packet(time,inputs,version=12){
  const data=[version,70019,time,inputs]
  let sum=2166136261
  for(const ch of JSON.stringify(data))sum=Math.imul(sum^ch.charCodeAt(0),16777619)
  return JSON.stringify([...data,sum>>>0])
}
test('Exchange journal rejects skipped, early, repeated or forged signatures',()=>{
  const start=[0,'exchange',0,'auto'],sign=[60,'northSlot',null],swap=[120,'outerSlot',null]
  assert.ok(decodeBattle(packet(121,[start,sign,swap])))
  for(const rows of [
    [start],[start,sign],[start,sign,[119,'outerSlot',null]],
    [start,sign,[120,'divert',null]],[start,sign,swap,swap],
    [start,sign,[120,'northSlot',null],swap],[start,sign,[120,'outerSlot',1]],
    [start,[60,'outerSlot',null],swap],
    [[0,'exchange',1,'auto'],sign,swap],[[0,'exchange',0,'manual'],sign,swap]
  ])assert.equal(decodeBattle(packet(121,rows)),null,JSON.stringify(rows))
  assert.equal(decodeBattle(packet(121,[start,sign,swap],11)),null)
  assert.equal(decodeBattle(packet(121,[[0,'slot',0,'auto'],sign,swap],11)),null)
})

test('Two North departures require opposite choices at 16 kn and replay to the same decision after arrival',()=>{
  for(const [seed,choice,win,finish] of [
    [70019,'northSlot',false,885],[70019,'outerSlot',true,1142],
    [70018,'northSlot',true,970],[70018,'outerSlot',false,1095]
  ]){
    const {s,inputs}=opening(seed,'northSlot')
    sail(s,120)
    const frame=reviewFrame(s)
    const pending=structuredClone(s)
    assert.ok(order(s,choice))
    record(inputs,s,choice)
    sail(s,1440)
    assert.equal(s.result,win?'win':'loss')
    assert.equal(s.time,finish)
    const restored=retryAt(s,inputs,frame)
    assert.deepEqual(restored.state,pending)
  }
})
