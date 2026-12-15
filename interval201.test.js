import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {continueCrew,decodeBattle,encodeBattle,retryAt} from './single-check.js'
import {finishWake,pulse} from './resonance.js'

// Fixed v1 checkpoints captured before the arcade scoring change.
test('legacy checkpoints retain a recorded note and award its credit only once',()=>{
  const pending='[1,1987,1,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],1537126823]'
  const complete='[1,1987,18,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],4253630121]'
  // The same legacy input with a valid automatic checksum must fail closed.
  assert.equal(decodeBattle('[51,1987,1,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],4284989684]'),null)
  const {state,inputs}=decodeBattle(pending)
  assert.equal(encodeBattle(state,inputs),pending)
  assert.equal(state.battle.support.left,60)
  while(state.time<18)step(state)
  assert.equal(encodeBattle(state,inputs),complete)
  const restored=decodeBattle(complete)
  assert.deepEqual(restored.state,state)
  assert.equal(state.battle.wake.last,'Drift · 1/3 · +5s support')
  step(restored.state)
  assert.equal(restored.state.battle.support.left,65)
})

for(const card of [0,1,2])test('automatic story '+card+' has no timing score across pending and completed saves',()=>{
  const s=startEncounter(1987,false,0,true,true)
  const b=s.battle
  b.wake.automatic=true
  const inputs=[[0,'offshore',0],[0,'card',card],[0,'fire',null]]
  assert.ok(order(s,'card',card))
  assert.ok(order(s,'fire',null))
  const due=b.pending
  assert.ok(due>1)
  function reload(){
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],51)
    const restored=decodeBattle(raw)
    assert.deepEqual(restored.state,s)
    return restored.state
  }
  const resumed=reload()
  assert.throws(()=>encodeBattle(s,[...inputs,[0,'beat',null]]),/did not replay/)
  while(s.time<due){
    assert.equal(order(s,'beat',null),false)
    assert.ok(!pulse(s)?.open)
    step(s)
    step(resumed)
  }
  assert.deepEqual(s,resumed)
  assert.equal(b.pending,0)
  assert.equal(b.wake.run,null)
  assert.equal(b.wake.missed,false)
  assert.equal(b.support.left,60)
  assert.equal(s.repairs,2)
  assert.equal(s.contacts.find(v=>v.id===b.lastEvent).loss,1)
  assert.ok(s.logTimes.includes(due))
  assert.doesNotMatch(s.log.join(' '),/\d\/3|beat|pulse|bonus/i)
  const complete=reload()
  finishWake(complete)
  assert.deepEqual(complete,s)
  step(complete)
  step(s)
  assert.deepEqual(complete,s)
})

test('automatic regional replay preserves the region and departure under retry',()=>{
  for(let i=0;i<4;i++){
    const mode='ocean199-'+i
    const s=startEncounter(1987,false,0,true,mode,'manual')
    s.battle.wake.automatic=true
    const inputs=[[0,mode,0,'manual']]
    step(s)
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],93+i)
    const {state,review}=decodeBattle(raw)
    assert.deepEqual(state,s)
    step(s)
    const retry=retryAt({...s,result:'loss'},inputs,review.at(-1))
    assert.ok(retry)
    assert.deepEqual(retry.state,state)
  }
})

test('legacy patrol switches only between events and replays the old credit once',()=>{
  const {state,inputs}=decodeBattle('[1,1987,1,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],1537126823]')
  assert.equal(continueCrew(state,inputs),false)
  while(state.time<18)step(state)
  assert.equal(continueCrew(state,inputs),true)
  assert.equal(continueCrew(state,inputs),false)
  assert.equal(order(state,'fire'),true)
  inputs.push([state.time,'fire',null])
  const raw=encodeBattle(state,inputs)
  assert.equal(JSON.parse(raw)[0],1)
  const restored=decodeBattle(raw)
  assert.deepEqual(restored.state,state)
  assert.equal(pulse(restored.state),undefined)
  while(restored.state.battle.pending)step(restored.state)
  assert.equal(restored.state.battle.support.left,65)
  assert.deepEqual(decodeBattle(encodeBattle(restored.state,inputs)).state,restored.state)
})
