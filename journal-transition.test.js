import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle,encodeBattle,record,tryCrewAction} from './single-check.js'

import {order} from "./sim.js"
const legacy='[1,1987,18,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],4253630121]'

test('a rejected continuation leaves the restored state and journal intact',()=>{
  const {state,inputs}=decodeBattle(legacy)
  const original=state.battle.wake
  assert.equal(tryCrewAction(state,inputs,()=>false),false)
  assert.throws(()=>tryCrewAction(state,inputs,()=>{throw Error('abort')}),/abort/)
  assert.equal(state.battle.wake,original)
  assert.deepEqual(state,decodeBattle(legacy).state)
  assert.equal(encodeBattle(state,inputs),legacy)
})

test('an accepted continuation records exactly one transition and replays it',()=>{
  const {state,inputs}=decodeBattle(legacy)
  const check=()=>{
    assert.equal(state.battle.wake.automatic,true)
    assert.equal(state.battle.wake.legacyStart,true)
    return true
  }
  assert.equal(tryCrewAction(state,inputs,check),true)
  assert.equal(tryCrewAction(state,inputs,check),true)
  assert.deepEqual(inputs.slice(3),[[18,'crew201',null]])
  assert.deepEqual(decodeBattle(encodeBattle(state,inputs)).state,state)
})

test('the journal replays the transition before the accepted helm change',()=>{
  const {state,inputs}=decodeBattle(legacy)
  assert.equal(tryCrewAction(state,inputs,()=>{order(state,'speed',7);return state.targetSpeed===7}),true)
  record(inputs,state,'speed',7)
  assert.deepEqual(inputs.slice(3),[[18,'crew201',null],[18,'speed',7]])
  assert.deepEqual(decodeBattle(encodeBattle(state,inputs)).state,state)
})
