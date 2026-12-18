import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {respond} from '../combat-watch.js'
import {navigable} from '../regional-bed.js'
import {keel} from '../seabed.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'

const unit=(s,id)=>s.contacts.find(v=>v.id===id)
const pose=v=>[v.x,v.y,v.heading,v.speed]
function fresh(seed){
  const state=startCareerPatrol('raider',false,seed)
  const inputs=[[0,'ocean207-2',0,'manual']]
  record(inputs,state,'speed',0)
  assert.notEqual(order(state,'speed',0),false)
  return {state,inputs}
}
function tick(s){
  step(s)
  assert.equal(s.result,null)
  respond(s)
}

// Greatest whole centimetre of spare depth guaranteed at all three probes.
function marginCm(bed,v,previous){
  const clear=cm=>navigable(bed,v.x,v.y,v.heading,keel+(v.depth||0)+cm/100)
  assert.ok(clear(0))
  if(clear(previous))return previous
  let lo=0,hi=previous
  while(hi-lo>1){
    const mid=Math.floor((hi+lo)/2)
    if(clear(mid))lo=mid
    else hi=mid
  }
  return lo
}

export {unit,pose,fresh,tick,marginCm}
