import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {create,forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {detourOptions,previewHeading} from './detour-preview.js'
import {slotEstimate} from './slot-offer.js'
import {record,encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {reviewFrame} from './review.js'
import {addReport} from './watch-stamps.js'

function advance(s,time){
  while(!s.result&&s.time<time){
    step(s)
    respond(s)
  }
  assert.equal(s.logTimes.length,s.log.length)
  assert.ok(s.logTimes.every((t,i)=>Number.isInteger(t)&&t>=0&&t<=(i?s.logTimes[i-1]:s.time)))
}

test('same helm report on 40 distinct ticks retains the latest 32 clocks across reload',()=>{
  const s=startEncounter(1987,true,0,true,'berth','auto')
  const journal=[[0,'berth',1,'auto']]
  assert.ok(s.log.length>0)
  assert.deepEqual(s.logTimes,s.log.map(()=>0))
  for(let t=1;t<=40;t++){
    advance(s,t)
    assert.ok(order(s,'waypoint',null))
    record(journal,s,'waypoint',null)
  }
  assert.equal(s.log.length,32)
  assert.equal(new Set(s.log).size,1)
  assert.deepEqual(s.logTimes,Array.from({length:32},(_,i)=>40-i))
  assert.deepEqual(decodeBattle(encodeBattle(s,journal)).state,s)
})

test('pilot and helm previews never leave phantom timestamps on the live boat',()=>{
  const s=startEncounter(1987,false,0,true,'slot','auto')
  advance(s,60)
  const before=structuredClone(s)
  forecast(s)
  assert.ok(previewHeading(s,95))
  assert.ok(detourOptions(s,[2400,800]).length)
  assert.ok(slotEstimate(s,false))
  assert.ok(slotEstimate(s,true))
  assert.deepEqual(s,before)
})

test('Bergen reports keep original timestamps through signing, reload and branching at the same second',()=>{
  const s=startEncounter(1987,false,0,true,'slot','auto')
  const journal=[[0,'slot',0,'auto']]
  advance(s,60)
  const frame=reviewFrame(s)
  const before=structuredClone(s)
  assert.ok(order(s,'outerSlot'))
  record(journal,s,'outerSlot')
  assert.match(s.log[0],/Outer booked/)
  assert.match(s.log[1],/Outer reach/)
  assert.match(s.log[2],/Choose pilot/)
  assert.deepEqual(s.logTimes.slice(0,3),[60,60,60])
  advance(s,180)
  assert.deepEqual(s.logTimes.slice(0,6),[180,134,132,60,60,60])
  assert.match(s.log[0],/transferred to Bergen/)
  assert.match(s.log[1],/crossed the line/)
  assert.match(s.log[2],/engine trouble/)
  const restored=decodeBattle(encodeBattle(s,journal))
  assert.deepEqual(restored.state,s)
  advance(s,s.deadline)
  assert.ok(s.result)
  const retry=retryAt(s,journal,frame)
  assert.deepEqual(retry.state,before)
  assert.ok(order(retry.state,'northSlot'))
  assert.match(retry.state.log[0],/North booked/)
  assert.equal(retry.state.logTimes[0],60)
  assert.ok(!retry.state.log.some(line=>line.includes('Outer booked')))
})

test('legacy non-single reports keep their original string-only shape',()=>{
  const s=create()
  addReport(s,'Test message')
  assert.equal(s.log[0],'Test message')
  assert.ok(!('logTimes' in s))
})

test('civilian opening log names only the selected duty, even on an alternate start',()=>{
  for(const mode of ['relief','recall','sealed','berth','queue','slot']){
    const s=startEncounter(1987,mode!=='slot',0,true,mode,'auto')
    assert.equal(s.log.at(-1),s.battle.report)
    assert.equal(s.logTimes.at(-1),0)
    assert.ok(!s.log.some(message=>message.includes('Hunt Petrel')))
  }
})
