import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {record,encodeBattle,decodeBattle,retryAt} from './single-check.js'

const deadlines={north:1005,outer:1215}
function advance(s,time){
  while(!s.result&&s.time<time){
    const prior=s.time
    step(s)
    assert.equal(s.time,prior+1)
    respond(s)
  }
}
function verifyPermit(s,permit){
  assert.equal(s.battle.duty.mode,'slot')
  assert.equal(s.battle.duty.permit,permit)
  assert.equal(s.deadline,deadlines[permit])
  assert.equal(!!s.battle.traffic.diverted,permit==='outer')
}
function roundtrip(s,inputs){
  const copy=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(copy.state,s)
  assert.deepEqual(copy.inputs,inputs)
  return copy
}
function lockCheck(s){
  const before=structuredClone(s)
  for(const key of ['northSlot','outerSlot','divert']){
    assert.equal(order(s,key),false,key+' should be locked')
    assert.deepEqual(s,before)
  }
}

test('both port permits commit the passage and deadline across 96 crossings',()=>{
  for(let seed=1;seed<=96;seed++){
    const s=startEncounter(seed,false,0,true,'slot','auto')
    advance(s,59)
    assert.equal(order(s,'northSlot'),false)
    assert.equal(order(s,'outerSlot'),false)
    advance(s,60)
    for(const permit of Object.keys(deadlines)){
      const branch=structuredClone(s)
      assert.equal(order(branch,permit+'Slot'),true)
      verifyPermit(branch,permit)
      lockCheck(branch)
    }
  }
})

for(const [permit,other] of [['north','outer'],['outer','north']]){
  test(permit+' permit survives reload and a 01:00 retry can sign the opposite passage',()=>{
    const seed=permit==='north'?1:96
    const s=startEncounter(seed,false,0,true,'slot','auto')
    const inputs=[[0,'slot',0,'auto']]
    advance(s,60)
    const dispatch=reviewFrame(s)
    const before=roundtrip(s,inputs)
    assert.equal(order(s,permit+'Slot'),true)
    record(inputs,s,permit+'Slot')
    const after=roundtrip(s,inputs)
    verifyPermit(after.state,permit)
    lockCheck(after.state)
    assert.deepEqual(after.review.at(-1),dispatch)
    advance(s,61)
    const committed=reviewFrame(s)
    lockCheck(s)
    advance(s,s.deadline)
    assert.ok(s.result)
    const fixed=retryAt(s,inputs,committed)
    verifyPermit(fixed.state,permit)
    lockCheck(fixed.state)
    const retry=retryAt(s,inputs,dispatch)
    assert.deepEqual(retry.state,before.state)
    assert.deepEqual(retry.inputs,before.inputs)
    assert.equal(order(retry.state,other+'Slot'),true)
    record(retry.inputs,retry.state,other+'Slot')
    const branch=roundtrip(retry.state,retry.inputs)
    verifyPermit(branch.state,other)
    assert.deepEqual(inputs,after.inputs)
    verifyPermit(s,permit)
  })
}

test('permit save refuses an unsigned departure after 01:00 or conflicting signatures',()=>{
  const s=startEncounter(42,false,0,true,'slot','auto')
  const inputs=[[0,'slot',0,'auto']]
  advance(s,60)
  assert.ok(order(s,'northSlot'))
  record(inputs,s,'northSlot')
  for(const key of ['northSlot','outerSlot']){
    assert.throws(()=>encodeBattle(s,[...inputs,[60,key,null]]),/did not replay/)
  }
  const unsigned=startEncounter(42,false,0,true,'slot','auto')
  advance(unsigned,60)
  step(unsigned)
  assert.equal(unsigned.result,'loss')
  assert.match(unsigned.reason,/No pilot booked/)
  assert.equal(order(unsigned,'northSlot'),false)
  assert.throws(()=>encodeBattle(unsigned,inputs.slice(0,1)),/No ongoing single battle/)
})

import {slotEstimate,bookingDue} from './slot-offer.js'
test('booking preview uses the published schedule without signing or reading future delays',()=>{
  for(const seed of [70019,70001]){
    const s=startEncounter(seed,false,0,true,'slot','auto')
    advance(s,60)
    const before=structuredClone(s)
    assert.ok(bookingDue(s))
    const n=slotEstimate(s,false),o=slotEstimate(s,true)
    assert.deepEqual(s,before)
    assert.equal(n.finish<=n.close,seed===70019)
    assert.equal(o.finish<=o.close,seed===70001)
    assert.ok(o.unknown)
    s.battle.convoy.delay+=90
    assert.deepEqual(slotEstimate(s,true),o)
    order(s,'outerSlot')
    assert.ok(!bookingDue(s))
    const log=s.log.filter(x=>x.includes('Outer booked')).length
    advance(s,61)
    assert.equal(s.log.filter(x=>x.includes('Outer booked')).length,log)
    assert.match(reviewFrame(s).dispatch,/Outer booked/)
  }
})
