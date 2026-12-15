import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function advance(s,time){
  while(!s.result&&s.time<time){
    step(s)
    respond(s)
  }
}

for(const [outer,at] of [[false,180],[true,239]]){
  test('v19 passage booking replays once and Retry straddles the order at '+at,()=>{
    const s=startEncounter(7,outer,0,true,'kelda155','auto')
    const inputs=[[0,'kelda155',Number(outer),'auto']]
    advance(s,at)
    const before=reviewFrame(s),original=encodeBattle(s,inputs)
    assert.ok(order(s,'bookWatch'))
    inputs.push([at,'bookWatch',null])
    advance(s,at+1)
    const after=reviewFrame(s),raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],19)
    const loaded=decodeBattle(raw).state
    assert.deepEqual(loaded,s)
    const {cargo,traffic,support,plan}=loaded.battle
    assert.equal(cargo.watchAt,at)
    assert.equal(cargo.reservedLane,outer?'alternate':'main')
    assert.equal(support.left,30)
    assert.deepEqual([traffic.main.hold,traffic.alternate.hold],outer?[210,12]:[12,210])
    assert.equal(loaded.goal.hold,12)
    assert.equal(plan.stops[0].hold,12)
    advance(loaded,loaded.deadline)
    assert.ok(loaded.result)
    for(const [frame,expected] of [[before,original],[after,raw]]){
      const retry=retryAt(loaded,inputs,frame)
      assert.equal(encodeBattle(retry.state,retry.inputs),expected)
    }
  })
}

test('v19 ordinary watch journals retain their original passage and cost',()=>{
  const raw='[19,7,239,[[0,"kelda155",0,"auto"],[239,"arrivalWatch",null]],4139944186]'
  const {state,inputs}=decodeBattle(raw)
  assert.equal(state.battle.cargo.reservedLane,undefined)
  assert.equal(state.battle.support.left,30)
  assert.equal(state.goal.hold,210)
  assert.equal(state.battle.traffic.alternate.hold,12)
  assert.equal(encodeBattle(state,inputs),raw)
})

test('valid checksums cannot authorize a legacy, mistimed, duplicate or non-null booking',()=>{
  const book=[180,'bookWatch',null],watch=[180,'arrivalWatch',null]
  for(const [version,...rows] of [[18,book],[19,[179,'bookWatch',null]],[19,[240,'bookWatch',null]],
    [19,[180,'bookWatch',0]],[19,book,book],[19,watch,book],[19,book,watch]]){
    const data=[version,7,240,[[0,version===18?'kelda151':'kelda155',0,'auto'],...rows]]
    let check=2166136261
    for(const c of JSON.stringify(data))check=Math.imul(check^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...data,check>>>0])),null)
  }
})
