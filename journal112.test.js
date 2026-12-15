import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function advance(s,to){
  while(!s.result&&s.time<to){
    step(s)
    respond(s)
  }
}

test('archived v14 #3 remains an ordinary Open ocean departure through the dispatch minute',()=>{
  // Captured in 0.111 with Outer reach, Extra hands, Auto helm.
  const raw='[14,3,120,[[0,"ocean111",3,"auto"]],2738911001]'
  const copy=decodeBattle(raw)
  assert.ok(copy)
  assert.equal(copy.state.battle.duty,undefined)
  assert.equal(copy.review[60].dispatch,undefined)
  assert.equal(copy.state.goal.hold,210)
  assert.equal(encodeBattle(copy.state,copy.inputs),raw)
  advance(copy.state,copy.state.deadline)
  assert.ok(copy.state.result)
  const retry=retryAt(copy.state,copy.inputs,copy.review[60])
  assert.ok(retry)
  advance(retry.state,120)
  assert.equal(encodeBattle(retry.state,retry.inputs),raw)
})

test('Open ocean assigns sealed orders only to multiples of three and retains v14 passage schedules',()=>{
  for(const seed of [...Array(25).keys(),1987,65535,65536,0xffffffff]){
    const old=startEncounter(seed,false,0,true,'ocean111')
    const s=startEncounter(seed,false,0,true,'ocean112')
    const b=s.battle
    assert.equal(b.duty?.mode,seed%3===0?'sealed':undefined,'seed '+seed)
    assert.equal(old.battle.duty,undefined)
    assert.equal(b.civilianCrossing,true)
    assert.equal(b.convoy.pilotAt,old.battle.convoy.pilotAt)
    assert.equal(b.traffic.main.hold,old.battle.traffic.main.hold)
    assert.equal(b.traffic.alternate.hold,old.battle.traffic.alternate.hold)
    assert.equal(s.goal.hold,old.goal.hold)
  }
})

for(const [seed,outer,sealed] of [[3,true,true],[9,false,true],[1,true,false],[1987,false,false]]){
  test('v15 #'+seed+' '+(sealed?'sealed':'standard')+' retries before, at and after 01:00',()=>{
    const helm=seed===1987?undefined:'auto'
    const watch=seed===1987?0:1
    const s=startEncounter(seed,outer,watch,true,'ocean112',helm)
    const opening=[0,'ocean112',watch*2+Number(outer)]
    if(helm)opening.push(helm)
    const inputs=[opening]
    const frames=[]
    for(const t of [0,59,60,61,120]){
      advance(s,t)
      assert.equal(s.time,t)
      const frame=reviewFrame(s)
      assert.equal(!!frame.dispatch,sealed&&t===60)
      frames.push(frame)
    }
    const raw=encodeBattle(s,inputs)
    assert.deepEqual(JSON.parse(raw).slice(0,4),[15,seed,120,inputs])
    const copy=decodeBattle(raw)
    assert.deepEqual(copy.state,s)
    assert.equal(encodeBattle(copy.state,copy.inputs),raw)
    advance(s,s.deadline)
    assert.ok(s.result)
    for(const frame of frames){
      assert.deepEqual(copy.review[frame.time],frame)
      const retry=retryAt(s,inputs,frame)
      assert.ok(retry,'retry at '+frame.time)
      assert.deepEqual(retry.inputs,inputs)
      assert.equal(retry.state.battle.duty?.mode,sealed?'sealed':undefined)
      advance(retry.state,120)
      assert.deepEqual(retry.state,copy.state)
      advance(retry.state,s.time)
      assert.deepEqual(retry.state,s)
    }
  })
}

test('v15 cannot substitute a v14 or standalone sealed departure even with a valid checksum',()=>{
  for(const [version,key] of [[15,'sealed'],[15,'ocean111'],[8,'ocean112'],[14,'ocean112']]){
    const packet=[version,3,0,[[0,key,0]]]
    let check=2166136261
    for(const c of JSON.stringify(packet))check=Math.imul(check^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...packet,check>>>0])),null)
  }
})
