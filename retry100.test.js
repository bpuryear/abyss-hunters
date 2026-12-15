import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeBattle,encodeBattle,retryAt,record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'

const load=path=>decodeBattle(readFileSync('docs/evidence/'+path+'.txt','utf8'))
function finish({state,review}){
  while(!state.result){
    step(state)
    respond(state)
    review.push(reviewFrame(state))
  }
}
test('review retry restores the displayed instant before same-second player orders',()=>{
  const voyage=load('core99/after99')
  const control=load('core99/before99')
  finish(voyage)
  const {state,inputs,review}=voyage
  const old=structuredClone(inputs)
  const branch=retryAt(state,inputs,review[552])
  for(const key of ["state","review","course","inputs","previousPose"])assert.deepEqual(branch[key],control[key])
  assert.deepEqual(retryAt(state,inputs,review[553]).inputs,old)
  assert.deepEqual(retryAt(state,inputs,review[0]).inputs,[old[0]])
  assert.ok(encodeBattle(branch.state,branch.inputs))
  finish(branch)
  assert.equal(branch.state.time,1176)
  assert.equal(branch.state.result,'win')
  assert.equal(state.time,1320)
  assert.deepEqual(inputs,old)
})
test('new orders after retry save and replay without future commands',()=>{
  const voyage=load('core97/wait')
  finish(voyage)
  const {state,inputs,review}=voyage
  const branch=retryAt(state,inputs,review[978])
  order(branch.state,'speed',7)
  record(branch.inputs,branch.state,'speed',7)
  const saved=decodeBattle(encodeBattle(branch.state,branch.inputs))
  assert.equal(saved.state.targetSpeed,7)
  assert.deepEqual(saved.review,review.slice(0,979))
  assert.deepEqual(saved.inputs.at(-1),[978,'speed',7])
  assert.notEqual(state.targetSpeed,7)
})
test('reject a mismatched journal, terminal frame and active voyage',()=>{
  const v=load('core97/wait')
  assert.equal(retryAt(v.state,v.inputs,v.review[0]),null)
  finish(v)
  assert.equal(retryAt(v.state,v.inputs,v.review.at(-1)),null)
  assert.equal(retryAt(v.state,v.inputs,{...v.review[980],x:999}),null)
  assert.equal(retryAt(v.state,[],v.review[980]),null)
})
