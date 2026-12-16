import test from 'node:test'
import assert from 'node:assert/strict'
import {newCaptain,nextCaptain,saveCaptain,loadCaptain,settleCaptain,stayCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {serviceHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {inYardAtDeparture,nextMorning,readyAt} from './captain-calendar.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'

function slot(){
  let raw=null
  return {getItem:()=>raw,setItem:(_,value)=>{raw=value}}
}
const captain=newCaptain('Sam Reid','ferry')
const journal=()=>[[0,'ocean207-2',0,'manual']]

function arrival(kits){
  const store=slot(),s=startCareerPatrol('ferry'),inputs=journal()
  function act(key,value){order(s,key,value);record(inputs,s,key,value)}
  act('heading',22)
  while(!s.result&&s.time<2100){
    if(s.time===1050)act('depth',220)
    if(s.time===1200)act('guide')
    if(s.time===1290)act('depth',38)
    if(s.time===1310){
      const checkpoint=saveCaptain(captain,s,inputs,null,store)
      assert.ok(checkpoint.ok)
      assert.deepEqual(loadCaptain(store).replay.state,s)
    }
    if(kits&&s.time===1310||kits===2&&s.time===1400)act('repair')
    if(kits&&s.time===1310+kits*90){
      if(!s.battle.guided)act('guide')
      act('speed',16)
    }
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  const prior=store.getItem()
  const result=settleCaptain(captain,s,prior,store)
  assert.ok(result.ok)
  assert.equal(settleCaptain(captain,s,prior,store).reason,'changed')
  const {career,inPort}=loadCaptain(store)
  assert.ok(inPort)
  assert.deepEqual(career,result.career)
  return {store,career,prior}
}

test('One saved voyage, three returns. Yard time changes the next sailing without changing passenger credit',()=>{
  const returns=[0,1,2].map(arrival)
  assert.equal(new Set(returns.map(r=>r.prior)).size,1)
  for(const [kits,{store,career}] of returns.entries()){
    const first=career.portReport
    assert.equal(first.responder,'Sable')
    assert.equal(first.at,451)
    assert.equal(serviceLedger(career).completed,1)
    assert.deepEqual(first.yard,{points:74-kits*25,kits})
    assert.equal(readyAt(first)-first.time,[37,25.5,14][kits]*3600)
    assert.equal(serviceHistory(career).at(-1).second,first.time)
    assert.equal(inYardAtDeparture(first),kits<2)
    const next=nextCaptain(career,'onward')
    assert.equal(!!next,kits===2)
    assert.equal(!!nextCaptain(career,'explore'),kits===2)
    if(!next){
      assert.ok(stayCaptain(career,store.getItem(),store).ok)
      const waiting=loadCaptain(store)
      assert.ok(endCaptain(waiting.career,null,waiting.raw,store).ok)
      const final=loadCaptain(store).career,history=serviceHistory(final)
      assert.equal(serviceLedger(final).entries.length,1)
      assert.equal(serviceLedger(final).completed,1)
      assert.ok(history.some(e=>e.title==='Island mail sailed'))
      assert.ok(history.some(e=>e.title==='Sable still in the yard'))
      assert.ok(!history.some(e=>e.title==='Second departure'||e.title==='Sable ready for sea'))
    }else{
      const state=startCareerPatrol('onward',true)
      assert.ok(saveCaptain(next,state,journal(),store.getItem(),store).ok)
      const restored=loadCaptain(store)
      assert.equal(restored.replay.state.hull,100)
      assert.equal(restored.replay.state.repairs,2)
      assert.deepEqual(restored.career.portReport,first)
      assert.equal(restored.career.calendar,'1984-06-19T06:00:00Z')
    }
  }
})

test('Yard work finishing on the departure second still allows sailing',()=>{
  for(const offset of [-1,0,1]){
    const store=slot(),s=startCareerPatrol('ferry')
    Object.assign(s.battle.career.ferry,{at:451,responder:'Sable'})
    Object.assign(s,{result:'win',time:nextMorning-5400+offset,hull:99.8,repairs:1})
    const port=settleCaptain(captain,s,null,store)
    assert.ok(port.ok)
    const {career}=port
    assert.equal(readyAt(career.portReport),nextMorning+offset)
    assert.equal(!!nextCaptain(career,'onward'),offset<=0)
    assert.ok(stayCaptain(career,port.raw,store).ok)
    const wait=loadCaptain(store)
    assert.ok(endCaptain(wait.career,null,wait.raw,store).ok)
    const history=serviceHistory(loadCaptain(store).career)
    assert.deepEqual(history.filter(e=>e.title==='Sable ready for sea').map(e=>e.second),[nextMorning+offset])
  }
})

test('Invalid work or a fabricated departure cannot bypass the calendar',()=>{
  const {career}=arrival(0)
  for(const yard of [{points:-1,kits:1},{points:0,kits:3},{points:.1,kits:0},{points:0,kits:0},{points:0,kits:1,ready:true}]){
    const c=structuredClone(career)
    c.portReport.yard=yard
    assert.equal(stayCaptain(c,null,slot()).ok,false)
  }
  const forged=nextCaptain(arrival(2).career,'onward')
  forged.portReport=career.portReport
  assert.equal(saveCaptain(forged,startCareerPatrol('onward',true),journal(),null,slot()).ok,false)
})

test('Restored stores and dated yard history survive a second return without future events',()=>{
  const {store,career}=arrival(2)
  const next=nextCaptain(career,'onward')
  const state=startCareerPatrol('onward',true)
  const departure=saveCaptain(next,state,journal(),store.getItem(),store)
  assert.ok(departure.ok)
  const restored=loadCaptain(store).replay.state
  order(restored,'heading',22)
  while(!restored.result&&restored.time<2700){
    if(restored.time===1200)order(restored,'guide')
    step(restored)
    respond(restored)
  }
  assert.equal(restored.result,'win')
  assert.ok(settleCaptain(next,restored,departure.raw,store).ok)
  const final=loadCaptain(store).career
  const history=serviceHistory(final)
  assert.deepEqual(history.filter(e=>e.title==='Sable ready for sea').map(e=>e.second),[1532+14*3600])
  assert.equal(history.at(-1).second,nextMorning+restored.time)
  assert.equal(serviceLedger(final).completed,2)
  assert.equal(serviceLedger(final).seaSeconds,1532+restored.time)
  assert.equal(serviceLedger(final).commandSeconds,nextMorning+restored.time)
})
