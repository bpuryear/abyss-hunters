import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle,encodeBattle,retryAt} from './single-check.js'
import {reviewFrame,recentHoldLoss} from './review.js'
import {order,step} from './sim.js'
import {updateWatchLine} from './watch-line.js'
import {comparePassages,passageMarkup} from './passage-review.js'

const before='[15,15,1009,[[0,"ocean112",1,"auto"],[0,"speed",16],[180,"speed",16]],2718136194]'
function advance({state,review},time){
  while(!state.result&&state.time<time){
    step(state)
    review.push(reviewFrame(state))
  }
  assert.equal(state.time,time)
}
function lanes(s,loss){
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  updateWatchLine(s,get,get,true,undefined,undefined,loss)
  return nodes
}
test('a live closure keeps the cause through compression and restore, then gives way to fresh credit',()=>{
  const run=decodeBattle(before)
  const {state:s,review,inputs}=run
  assert.equal(recentHoldLoss(s,review),undefined)
  advance(run,1010)
  const reset=recentHoldLoss(s,review)
  assert.deepEqual(reset,{time:1010,lane:'alternate',detail:'Bergen in passage',seconds:5,gate:'Outer reach',route:false})
  const {alternateLane}=lanes(s,reset)
  assert.match(alternateLane.firstElementChild.textContent,/5 s lost.*210 s/)
  assert.match(alternateLane.lastElementChild.textContent,/Bergen/)
  assert.match(passageMarkup(s,comparePassages(s),{reset}),/16:50.*5 s lost.*Bergen in passage.*210 uninterrupted seconds/)
  const copy=structuredClone(s)
  copy.deadline=copy.time+209
  assert.match(lanes(copy,reset).alternateLane.firstElementChild.textContent,/1s short/)
  advance(run,1085)
  const restored=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(recentHoldLoss(restored.state,restored.review),reset)
  advance(run,1086)
  assert.equal(s.battle.plan.seconds,1)
  assert.equal(recentHoldLoss(s,review),undefined)
  advance(run,1295)
  assert.equal(s.result,'win')
})
test('paused diversions charge the old passage once, even on immediate return or reload',()=>{
  const run=decodeBattle(before)
  const {state:s,review,inputs}=run
  const original=structuredClone(review.at(-1))
  for(let i=0;i<2;i++){
    assert.ok(order(s,'divert'))
    inputs.push([s.time,'divert',null])
    const loss=recentHoldLoss(s,review)
    assert.equal(loss.lane,'alternate')
    assert.equal(loss.time,1009)
    assert.equal(loss.seconds,5)
    assert.equal(loss.detail,i?'Route changed and restored':'Route changed to North passage')
    assert.deepEqual(review.at(-1),original)
    const copy=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(recentHoldLoss(copy.state,copy.review),loss)
  }
  advance(run,1010)
  assert.equal(recentHoldLoss(s,review).time,1009)
  advance(run,1040)
  assert.equal(recentHoldLoss(s,review),undefined)
  while(!s.result)step(s)
  const retry=retryAt(s,inputs,review[1009])
  assert.equal(retry.state.battle.plan.seconds,5)
  assert.equal(recentHoldLoss(retry.state,retry.review),undefined)
})

test('leaving an open passage explains how to restart without replacing a later hold',()=>{
  const run=decodeBattle(before)
  const {state:s,review}=run
  // Isolate an exit while the passage is still open.
  s.x=s.goal.x+s.goal.radius+1
  s.y=s.goal.y
  s.battle.plan.seconds=0
  s.time++
  const sample=reviewFrame(s)
  review.push(sample)
  const loss=recentHoldLoss(s,review)
  assert.equal(loss.detail,'1 m outside circle')
  assert.equal(loss.seconds,5)
  assert.match(lanes(s,loss).alternateLane.lastElementChild.textContent,/Left circle · Return to restart/)
  s.battle.plan.seconds=1
  assert.equal(recentHoldLoss(s,review),undefined)
})
