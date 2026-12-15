// Reproduce the shared #41 branch of both Workshop policies in jobs118.mjs.
// Stop after the 19:10 incident, before ordering or declining the third repair.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

export function fixture119(){
  const state=startEncounter(41,true,0,true,'ocean112','auto')
  const inputs=[[0,'ocean112',1,'auto']]
  const issue=(key,value=null)=>{
    inputs.push([state.time,key,value])
    order(state,key,value)
  }
  for(let t=1;t<=1150;t++){
    const working=state.repairing
    step(state)
    respond(state)
    assert.equal(state.time,t)
    if(working&&!state.repairing)issue('speed',16)
    if(t===310||t===730)issue('repair')
    if(t===310)issue('support',1)
    if(t===325)issue('support',0)
  }
  assert.equal(state.battle.lastOwn,1150)
  assert.equal(state.repairs,1)
  assert.deepEqual(state.battle.support.progress,[45,15,0])
  const raw=encodeBattle(state,inputs)
  assert.deepEqual(decodeBattle(raw).state,state)
  return {state,raw}
}
