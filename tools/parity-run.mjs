import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {assignWatch,respond} from '../combat-watch.js'

export function finishTime(mode,seed,outer,onTick){
  const s=startEncounter(seed,outer,0,true,mode),b=s.battle
  assert.ok(b.bluewater,mode+' missing open ocean geometry')
  assert.equal(b.traffic.diverted,outer)
  assert.ok(assignWatch(s,'patch'))
  if(!b.guided)order(s,'guide')
  assert.ok(order(s,'fire'))
  while(!s.result){
    step(s)
    respond(s)
    if(!b.pending&&b.ammo===5&&!s.result)assert.ok(order(s,'fire'))
    onTick?.(s)
    assert.ok(s.time<=s.deadline)
  }
  return s.result==='win'?s.time:null
}
