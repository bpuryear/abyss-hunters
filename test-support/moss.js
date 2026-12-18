import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {respond} from '../combat-watch.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'

export function until(s,time){
  while(s.time<time&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,time)
}

// Repeat the same East booking without firing to isolate the crossing.
export function moss(fire,{legacy=false,west=false}={}){
  // Version 105 preceded the escort clock. Keep its original formation.
  const s=legacy
    ? startCareerPatrol('raider',false,7,false,false,false,true,[],false,false)
    : startCareerPatrol('raider')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
  }
  issue('survey','Sonar')
  until(s,12)
  issue('select','C05')
  issue('prepare','heavy')
  until(s,36)
  if(fire)issue('fire')
  until(s,72)
  issue('heading',20)
  issue('bookExit')
  if(west)issue('selectExit')
  return {s,inputs}
}
