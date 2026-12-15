import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle,encodeBattle,record} from './single-check.js'
import {order,step} from './sim.js'
import {damageSheet} from './damage-sheet.js'

// Frozen v15 journal from docs/evidence/core122/queue/queue.json, at 04:59.
const legacy='[15,45,299,[[0,"ocean112",0,"auto"],[0,"depth",0],[60,"speed",0],[180,"speed",16],[225,"depth",38],[240,"repairResume",null]],1683977092]'

function reload(state,inputs){
  const replay=decodeBattle(encodeBattle(state,inputs))
  assert.deepEqual(replay.inputs,inputs)
  assert.deepEqual(replay.state,state)
  return replay.state
}

for(const cancel of [false,true]){
  test('legacy restart '+(cancel?'cancelled':'kept')+' at 04:59 survives both sides of completion',()=>{
    const {state,inputs}=decodeBattle(legacy)
    assert.equal(encodeBattle(state,inputs),legacy)
    assert.match(damageSheet(state),/data-detail="cancelResume"/)
    if(cancel){
      assert.equal(order(state,'cancelResume'),true)
      record(inputs,state,'cancelResume')
      assert.deepEqual(inputs.at(-1),[299,'cancelResume',null])
    }
    const last=reload(state,inputs)
    assert.equal(!!last.battle.repairResume,!cancel)
    assert.equal(damageSheet(last).includes('data-detail="cancelResume"'),!cancel)
    assert.deepEqual([last.time,last.repairing,last.targetSpeed,last.speed],[299,1,0,0])

    step(last)
    const target=cancel?0:16
    assert.deepEqual([last.time,last.repairing,last.targetSpeed,last.speed],[300,0,target,0])
    assert.equal(last.battle.repairResume,undefined)
    assert.deepEqual([last.hull,last.repairs],[71,1])
    const finished=reload(last,inputs)
    assert.doesNotMatch(damageSheet(finished),/data-detail="cancelResume"|data-detail="resume"/)
    step(finished)
    assert.deepEqual([finished.time,finished.targetSpeed,finished.speed],[301,target,cancel?0:.5])
  })
}
