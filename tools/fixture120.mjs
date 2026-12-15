// Sealed watch #60. A minute at the surface in a gale damages the hull.
// Stop with five officially credited seconds, before ordering repairs.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {recalled} from '../patrol-duty.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

export function fixture120(){
  const state=startEncounter(60,false,0,true,'ocean112','auto')
  const inputs=[[0,'ocean112',0,'auto']]
  const issue=(key,value=null)=>{
    inputs.push([state.time,key,value])
    order(state,key,value)
  }
  const advance=until=>{
    while(!state.result&&state.time<until){
      step(state)
      respond(state)
    }
    assert.equal(state.time,until)
  }
  issue('depth',0)
  advance(60)
  if(!recalled(state))issue('speed',0)
  issue('depth',38)
  advance(180)
  if(!state.battle.guided)issue('guide')
  issue('speed',16)
  advance(997)
  assert.equal(state.battle.duty.mode,'sealed')
  assert.ok(state.battle.secured)
  assert.equal(state.battle.plan.seconds,5)
  assert.equal(state.goal.hold,210)
  assert.equal(state.hull,87.25)
  assert.equal(state.speed,0)
  assert.equal(state.repairs,2)
  const raw=encodeBattle(state,inputs)
  assert.deepEqual(decodeBattle(raw).state,state)
  return {state,raw}
}
