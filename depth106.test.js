import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {decodeBattle,encodeBattle,retryAt,record} from './single-check.js'

// A v9 save made before ordered depth was added to the watch log.
const archived='[9,1987,180,[[0,"berth",1,"auto"],[0,"depth",70],[60,"depth",25],[60,"speed",0]],2178460120]'
const samples=[
  // time, measured depth, ordered depth before this second's inputs
  [0,38,38],[1,39,70],[31,69,70],[32,70,70],
  [60,70,70],[61,69,25],[104,26,25],[105,25,25],[180,25,25]
]
function check(frames){
  for(const [t,actual,target] of samples){
    assert.equal(frames[t].depth,actual,'depth at '+t)
    assert.equal(frames[t].orderedDepth,target,'order at '+t)
  }
}

test('Bergen · live depth history matches the pre-existing 03:00 journal',()=>{
  const s=startEncounter(1987,true,0,true,'berth','auto')
  const inputs=[[0,'berth',1,'auto']],frames=[reviewFrame(s)]
  const issue=(key,value)=>{
    order(s,key,value)
    record(inputs,s,key,value)
  }
  issue('depth',70)
  while(!s.result&&s.time<180){
    step(s)
    respond(s)
    frames.push(reviewFrame(s))
    if(s.time===60){
      issue('depth',25)
      issue('speed',0)
      const saved=decodeBattle(encodeBattle(s,inputs))
      assert.equal(saved.state.targetDepth,25)
      assert.equal(saved.review.at(-1).orderedDepth,70)
    }
  }
  check(frames)
  assert.equal(encodeBattle(s,inputs),archived)
  const copy=decodeBattle(archived)
  assert.deepEqual(copy.review,frames)
  assert.deepEqual(copy.state,s)
})

test('Bergen · retry at 01:00 excludes the new depth order, 01:01 includes it',()=>{
  const {state,inputs,review}=decodeBattle(archived)
  order(state,'speed',16)
  record(inputs,state,'speed',16)
  while(!state.result&&state.time<state.deadline){step(state);respond(state)}
  assert.ok(state.result)
  for(const [time,,target] of samples){
    const restored=retryAt(state,inputs,review[time])
    assert.equal(restored.state.targetDepth,target)
    assert.deepEqual(restored.review,review.slice(0,time+1))
    if(time===60){
      order(restored.state,'depth',45)
      step(restored.state)
      assert.equal(reviewFrame(restored.state).orderedDepth,45)
      assert.equal(review[61].orderedDepth,25)
    }
  }
})
