import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter,planFor} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {comparePassages} from './passage-review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function advance(s,to){
  while(!s.result&&s.time<to){
    step(s)
    respond(s)
  }
  if(to!==s.deadline)assert.equal(s.time,to)
}

// Both departures reach the transfer at 10:11 under Auto helm.
const transfer=611
for(const [seed,outer] of [[1,false],[91,true]]){
  const route=outer?'Outer reach':'North passage'
  const label='v14 #'+seed+' Auto via '+route
  test(label+' retains the course and reconstructs pilot handover on either side',()=>{
    const s=startEncounter(seed,outer,0,true,'ocean111','auto')
    const inputs=[[0,'ocean111',Number(outer),'auto']]
    const records=[]
    for(const time of [transfer-1,transfer,transfer+1]){
      advance(s,time)
      const moved=time>=transfer
      const {traffic,plan,convoy}=s.battle
      assert.ok(convoy.splitAt>0&&convoy.splitAt<transfer)
      assert.equal(convoy.arrivedAt,moved?transfer:undefined)
      assert.equal(s.battle.transfer?.time,moved?transfer:undefined)
      assert.equal(s.battle.guided,true)
      assert.equal(!!traffic.diverted,outer)
      assert.equal(s.goal.name,route)
      const required=moved?210:12
      assert.equal(s.goal.hold,required)
      assert.equal(plan.stops[0].hold,required)
      const comparison=comparePassages(s)
      assert.equal(comparison.current.required,required)
      assert.equal(comparison.alternate.required,moved?12:210)
      const frame=reviewFrame(s)
      assert.equal(frame.required,required)
      assert.equal(frame.alternate,outer)
      assert.equal(frame.convoy,time===transfer?s.battle.transfer.message:'')
      const raw=encodeBattle(s,inputs)
      assert.deepEqual(JSON.parse(raw).slice(0,4),[14,seed,time,inputs])
      const copy=decodeBattle(raw)
      assert.deepEqual(copy.state,s)
      assert.deepEqual(copy.review.at(-1),frame)
      records.push({frame,raw,copy})
    }
    advance(s,s.deadline)
    assert.ok(s.result)
    for(const {frame,raw,copy} of records){
      const retry=retryAt(s,inputs,frame)
      assert.ok(retry,'retry at '+frame.time)
      assert.deepEqual(retry.inputs,inputs)
      assert.equal(encodeBattle(retry.state,retry.inputs),raw)
      for(const replay of [retry,copy]){
        advance(replay.state,s.time)
        assert.deepEqual(replay.state,s)
      }
    }
  })

  test(label+' honors a hold already underway when Fjord arrives',()=>{
    const s=startEncounter(seed,outer,0,true,'ocean111','auto')
    advance(s,transfer-1)
    // Synthetic clearance in progress. Continue the real convoy and hold clocks.
    s.battle.secured=s.time-5
    s.battle.plan.seconds=5
    Object.assign(s,{x:s.goal.x,y:s.goal.y})
    advance(s,transfer)
    assert.equal(s.battle.convoy.arrivedAt,transfer)
    assert.equal(s.battle.plan.seconds,6)
    assert.equal(s.battle.transfer,undefined)
    assert.equal(s.goal.hold,12)
    assert.equal(comparePassages(s).alternate.required,210)
    advance(s,transfer+6)
    assert.equal(s.battle.plan.seconds,12)
    assert.equal(s.battle.transfer,undefined)
    assert.equal(s.result,'win')
  })
}

test('Planner predicts the actual holds and releases no future orders',()=>{
  for(let seed=1;seed<=96;seed++){
    const plan=planFor(seed,'ocean111')
    const s=startEncounter(seed,false,0,true,'ocean111')
    assert.deepEqual(plan.main,s.goal)
    assert.deepEqual(plan.alternate,s.battle.traffic.alternate)
    assert.equal(comparePassages(s).current.revised,undefined)
  }
})

test('Conditional forecasts show both pilot assignments only after the split',()=>{
  const s=startEncounter(1,false,0,true,'ocean111','auto')
  advance(s,208)
  assert.equal(comparePassages(s).current.revised,undefined)
  advance(s,209)
  const before=structuredClone(s)
  const {current,alternate}=comparePassages(s)
  assert.equal(current.revised.hold,210)
  assert.equal(alternate.revised.hold,12)
  assert.deepEqual(s,before)
  advance(s,611)
  assert.equal(comparePassages(s).current.revised,undefined)
})
