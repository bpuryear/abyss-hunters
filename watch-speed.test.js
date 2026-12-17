import test from 'node:test'
import assert from 'node:assert/strict'
import {watchSpeed} from './watch-history.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'
import {order} from './sim.js'

test('archived 01:00 stop first appears at 01:01 and disappears at rest',()=>{
  const raw='[9,1987,180,[[0,"berth",1,"auto"],[0,"depth",70],[60,"depth",25],[60,"speed",0]],2178460120]'
  const {review,state,inputs}=decodeBattle(raw)
  assert.equal(watchSpeed(review[0]),'9.0 kn · Order 16 kn')
  assert.equal(watchSpeed(review[60]),'16.0 kn')
  assert.equal(watchSpeed(review[61]),'15.5 kn · Order 0 kn')
  assert.equal(watchSpeed(review[180]),'0.0 kn')
  assert.equal(encodeBattle(state,inputs),raw)
})

test('reloading a held speed change preserves the last sample and earlier capped speed',()=>{
  const {state,inputs}=decodeBattle('[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]')
  order(state,'speed',24)
  record(inputs,state,'speed',24)
  const copy=decodeBattle(encodeBattle(state,inputs))
  const last=copy.review.at(-1)
  assert.equal(watchSpeed(last,copy.state.targetSpeed),'5.0 kn · Pending 24 kn')
  assert.equal(watchSpeed(copy.review[521]),'5.0 kn · Order 9 kn')
  assert.equal(watchSpeed(last,9),'5.0 kn · Order 9 kn')
  assert.equal(watchSpeed(last,5),'5.0 kn · Pending 5 kn')
  assert.equal(watchSpeed({speed:5},24),'5.0 kn')
})
