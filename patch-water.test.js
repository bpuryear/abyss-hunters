import {patchWater} from './damage-sheet.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {setWater,waterReadout,full} from './integrity.js'
import {patchOffer,patchSeconds} from './patch.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}

function driveHit(){
  const s=startCareerPatrol('raider',false,7)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  advance(s,12)
  issue('select','C05')
  issue('prepare','single')
  advance(s,36)
  issue('fire')
  advance(s,133)
  issue('survey','Sonar')
  advance(s,143)
  const restored=decodeBattle(encodeBattle(s,inputs),'raider').state
  assert.deepEqual(restored,s)
  return restored
}

function actual(s,key){
  const copy=structuredClone(s)
  assert.ok(order(copy,key))
  if(key==='patch')respond(copy)
  advance(copy,s.time+patchSeconds)
  const {own,pumping}=copy.battle
  const {level,trend,leak}=waterReadout(own,copy.repairing,pumping)
  return level+' water · '+(leak?trend.toLowerCase():'leaks sealed')
}

function compare(s){
  const offer=patchOffer(s)
  const before=structuredClone({s,offer})
  const pair=patchWater(s,offer)
  assert.deepEqual({s,offer},before)
  const {patch,skip}=pair
  assert.deepEqual({patch,skip},{patch:actual(s,'patch'),skip:actual(s,'declinePatch')})
  return {patch,skip}
}

test('saved Drive hit with one second left forecasts both choices through patch completion',()=>{
  const s=driveHit()
  const {key,left}=patchOffer(s)
  assert.deepEqual([key,left],['drive',1])
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'7% water · rising'})
})

test('Skip keeps the pumps running and a Drive patch leaves a second leak open',()=>{
  const s=driveHit()
  assert.ok(order(s,'pump'))
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'0% water · holding'})
  s.battle.own.helm=1
  assert.deepEqual(compare(s),{patch:'17% water · rising',skip:'2% water · holding'})
})

test('only show a safe, available war patch with time to finish',()=>{
  const s=driveHit()
  const offer=patchOffer(s)
  assert.equal(patchWater(s,undefined),undefined)
  s.deadline=s.time+patchSeconds
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'7% water · rising'})
  assert.equal(patchWater({...s,deadline:s.deadline-1},offer),undefined)
  const legacy=structuredClone(s)
  delete legacy.battle.career.war
  assert.equal(patchWater(legacy,patchOffer(legacy)),undefined)
  setWater(s.battle.own,full-1)
  const blocked=patchOffer(s)
  assert.ok(blocked.unsafe)
  assert.equal(patchWater(s,blocked),undefined)
})
