import test from 'node:test'
import assert from 'node:assert/strict'
import {newCaptain,loadCaptain,settleCaptain,nextCaptain,stayCaptain,waitCaptain,endCaptain,saveCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {portUpdate} from './captain-review.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'

function arrive(heading,available){
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const captain=newCaptain('Shore','free')
  const s=startCareerPatrol('free')
  s.battle.career.reliefAvailable=available
  assert.ok(!stayCaptain(captain,null,storage).ok)
  order(s,'heading',heading)
  while(!s.result&&s.time<3600){
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  const port=settleCaptain(captain,s,null,storage)
  assert.ok(port.ok)
  return {storage,port}
}

for(const [heading,available,responder,offer] of [
  [22,true,'Sable','onward'],[36,true,'Lark','replacement'],
  [36,false,'none','replacement'],[22,false,'Sable','replacement']
])test('stay after '+responder+' response with relief '+available,()=>{
  const {storage,port}=arrive(heading,available)
  assert.equal(port.career.portReport.responder,responder)
  const planned=nextCaptain(port.career,offer)
  assert.ok(planned)
  assert.deepEqual(stayCaptain(port.career,null,storage),{ok:false,reason:'changed'})
  const waiting=stayCaptain(port.career,port.raw,storage)
  assert.ok(waiting.ok)
  const slot=loadCaptain(storage)
  assert.ok(slot.inPort)
  assert.equal(slot.career.calendar,'1984-06-19T06:44:55Z')
  assert.equal(slot.career.departure,port.career.departure)
  assert.equal(slot.career.mission,port.career.mission)
  assert.deepEqual(slot.career.events,planned.events)
  assert.match(portUpdate(slot.career),offer==='onward'?/Lark sailed/:/West Pier/)
  assert.equal(nextCaptain(slot.career,'explore'),null)
  assert.ok(!stayCaptain(slot.career,slot.raw,storage).ok)
  assert.ok(!waitCaptain(slot.career,slot.raw,storage).ok)
  const opening=[[0,'ocean207-2',0,'manual']]
  assert.equal(saveCaptain(planned,startCareerPatrol(offer),opening,port.raw,storage).reason,'changed')
  assert.ok(!endCaptain(slot.career,startCareerPatrol(offer),slot.raw,storage).ok)
  assert.ok(endCaptain(slot.career,null,slot.raw,storage).ok)
  const final=loadCaptain(storage)
  assert.ok(final.ended)
  assert.equal(final.career.calendar,'1984-06-19T06:45:00Z')
  assert.deepEqual(final.career.ending,{location:'port',collectedAt:null})
  assert.deepEqual(final.career.portReport,port.career.portReport)
  assert.equal(final.career.secondReport,undefined)
  assert.equal(final.career.events.filter(e=>e==='ceasefire').length,1)
  assert.equal(nextCaptain(final.career,offer),null)
  assert.ok(!endCaptain(final.career,null,final.raw,storage).ok)
  assert.equal(loadCaptain(storage).raw,final.raw)
})

for(const [heading,mission,outward,inward,exit] of [
  [22,'onward',22,318,'West exit'],[36,'replacement',335,44,'East exit']
])test(mission+' can deliver through the other exit instead of waiting in port',()=>{
  const {storage,port}=arrive(heading,true)
  const next=nextCaptain(port.career,mission),s=startCareerPatrol(mission)
  const launched=saveCaptain(next,s,[[0,'ocean207-2',0,'manual']],port.raw,storage)
  assert.ok(launched.ok)
  assert.equal(stayCaptain(port.career,port.raw,storage).reason,'changed')
  assert.equal(stayCaptain(next,launched.raw,storage).reason,'invalid')
  order(s,'heading',outward)
  while(!s.result&&s.time<2700){
    if(s.time===500){
      assert.ok(s.battle.career.pickup.at)
      assert.ok(order(s,'selectExit'))
      order(s,'heading',inward)
    }
    if(s.targetSpeed&&Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<170)order(s,'speed',0)
    step(s)
    respond(s)
  }
  assert.equal(s.goal.name,exit)
  assert.equal(s.result,'win')
  const returned=settleCaptain(next,s,launched.raw,storage)
  assert.ok(returned.ok)
  assert.equal(returned.career.secondReport.collectedAt,s.battle.career.pickup.at)
})
