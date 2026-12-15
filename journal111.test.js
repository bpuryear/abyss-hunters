import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function advance(s,to){
  while(!s.result&&s.time<to){
    step(s)
    respond(s)
  }
}

function checkRoute(s,outer,northHold,outerHold){
  const {main,alternate,diverted}=s.battle.traffic
  assert.equal(main.hold,northHold)
  assert.equal(alternate.hold,outerHold)
  assert.equal(!!diverted,outer)
  assert.equal(s.goal.name,outer?'Outer reach':'North passage')
  assert.equal(s.goal.hold,outer?outerHold:northHold)
  assert.equal(s.battle.plan.stops[0].hold,s.goal.hold)
}

// Saved in 0.110 with a passage switch at 01:00, on seeds that now
// require a longer hold on the destination passage.
test('v13 still uses 12 seconds on both passages after switching and retrying',()=>{
  for(const raw of [
    '[13,1,120,[[0,"ocean110",2,"auto"],[60,"divert",null]],653290935]',
    '[13,2,120,[[0,"ocean110",3,"auto"],[60,"divert",null]],3133420215]'
  ]){
    const copy=decodeBattle(raw)
    assert.ok(copy)
    const outer=copy.state.battle.c.seed===1
    checkRoute(copy.state,outer,12,12)
    assert.equal(encodeBattle(copy.state,copy.inputs),raw)
    advance(copy.state,copy.state.deadline)
    assert.ok(copy.state.result)
    const retry=retryAt(copy.state,copy.inputs,copy.review[61])
    assert.ok(retry)
    checkRoute(retry.state,outer,12,12)
    advance(retry.state,120)
    assert.equal(encodeBattle(retry.state,retry.inputs),raw)
  }
})

for(const [seed,northHold,outerHold] of [[1987,12,12],[1,12,210],[2,210,12]]){
  for(const outer of [false,true]){
    test('v14 #'+seed+' from '+(outer?'Outer':'North')+' keeps both holds across replay and retry',()=>{
      const s=startEncounter(seed,outer,1,true,'ocean111','auto')
      const opening=[0,'ocean111',2+Number(outer),'auto']
      const inputs=[opening,[60,'divert',null]]
      const first=reviewFrame(s)
      checkRoute(s,outer,northHold,outerHold)
      advance(s,60)
      const before=reviewFrame(s)
      assert.ok(order(s,'divert'))
      checkRoute(s,!outer,northHold,outerHold)
      advance(s,61)
      const after=reviewFrame(s)
      advance(s,120)
      const raw=encodeBattle(s,inputs)
      assert.deepEqual(JSON.parse(raw).slice(0,4),[14,seed,120,inputs])
      const copy=decodeBattle(raw)
      assert.deepEqual(copy.state,s)
      advance(s,s.deadline)
      assert.ok(s.result)
      for(const frame of [first,before,after]){
        const retry=retryAt(s,inputs,frame)
        assert.ok(retry,'retry at '+frame.time)
        const switched=frame.time>60
        checkRoute(retry.state,switched?!outer:outer,northHold,outerHold)
        assert.deepEqual(retry.inputs,switched?inputs:[opening])
        if(!switched){
          advance(retry.state,60)
          assert.ok(order(retry.state,'divert'))
        }
        advance(retry.state,120)
        assert.deepEqual(retry.state,copy.state)
      }
    })
  }
}

test('v13 and v14 cannot exchange opening orders even with a valid checksum',()=>{
  for(const [version,key] of [[13,'ocean111'],[14,'ocean110']]){
    const packet=[version,1,0,[[0,key,0]]]
    let check=2166136261
    for(const c of JSON.stringify(packet))check=Math.imul(check^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...packet,check>>>0])),null)
  }
})
