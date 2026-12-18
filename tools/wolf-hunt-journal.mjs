import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'

export function wolfHuntJournal(time,{evadeAt=134,withdraw=false}={}){
  const s=startCareerPatrol('wolf',false,7),inputs=[[0,'ocean207-2',0,'manual']]
  function until(t){while(s.time<t){step(s);respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  for(let i=0;i<3;i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  issue('select','C04')
  issue('prepare','single')
  until(56)
  issue('fire')
  if(evadeAt<time){until(evadeAt);issue('evade')}
  if(withdraw){until(160);issue('breakOff')}
  until(time)
  let raw=null
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,{getItem:()=>raw,setItem:(_,v)=>raw=v}).ok)
  assert.deepEqual(loadCaptain({getItem:()=>raw}).replay.state,s)
  return raw
}
