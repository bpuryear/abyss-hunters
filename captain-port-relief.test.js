import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newCaptain,nextCaptain,loadCaptain,settleCaptain,stayCaptain,endCaptain,saveCaptain} from './captain-save.js'
import {ferryInPort,reliefNews} from './captain-calendar.js'
import {captainFlow,prepareDeparture} from './captain-flow.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'

function memory(raw=null){
  return {getItem:()=>raw,setItem:(_,value)=>{raw=value}}
}

function returnFirst(seed,early){
  const career=newCaptain('Sam Reid','ferry',seed)
  const {state}=prepareDeparture(career)
  order(state,'heading',34)
  order(state,'speed',early?16:0)
  while(!state.result&&state.time<3000){
    if(state.time===(early?330:900))order(state,'guide')
    step(state)
    respond(state)
  }
  assert.equal(state.result,'win')
  const store=memory()
  assert.ok(settleCaptain(career,state,null,store).ok)
  return loadCaptain(store)
}

for(const seed of [7,8])test('The same crew responds whether Sable waits at sea or in Faslane · '+seed,()=>{
  const early=returnFirst(seed,true),late=returnFirst(seed,false)
  const first=early.career.portReport
  assert.equal(first.time,seed===7?762:832)
  assert.equal(first.at,null)
  assert.equal(first.responder,'none')
  assert.equal(reliefNews(early.career),'')
  assert.deepEqual(serviceHistory(early.career).map(e=>e.second),[0,first.time])
  for(const mission of ['replacement','survey','onward','explore']){
    const a=nextCaptain(early.career,mission),b=nextCaptain(late.career,mission)
    assert.equal(!!a,!!b)
    if(!a)continue
    assert.deepEqual(a.events.filter(e=>e!==ferryInPort),b.events)
    assert.deepEqual(a.portReport,first)
    const {state,inputs}=prepareDeparture(a)
    const store=memory(early.raw)
    assert.ok(saveCaptain(a,state,inputs,early.raw,store).ok)
    assert.deepEqual(loadCaptain(store).replay.state,state)
    if(mission==='replacement')assert.equal(state.battle.career.pickup.name,'West Pier')
  }
  const store=memory(early.raw)
  assert.ok(stayCaptain(early.career,early.raw,store).ok)
  const waiting=loadCaptain(store)
  assert.ok(endCaptain(waiting.career,null,waiting.raw,store).ok)
  const final=loadCaptain(store).career
  const history=serviceHistory(final)
  const at=history.filter(e=>e.second===900)
  assert.equal(at.length,1)
  assert.equal(at[0].source,seed===7?'Lark':'Morrow')
  assert.equal(at[0].title,serviceHistory(late.career).find(e=>e.second===900).title)
  assert.equal(at[0].patrol,undefined)
  assert.equal(history.find(e=>e.patrol===1).second,first.time)
  assert.equal(history.filter(e=>e.title==='Storm at North Haven').length,1)
  assert.equal(finalHeadlines(final).filter(e=>e.index===history.indexOf(at[0])).length,1)
  assert.deepEqual(serviceLedger(final).entries,[{assigned:true,helped:false,seconds:first.time}])
  assert.equal(nextCaptain(early.career,'onward'),null)
  assert.equal(!!nextCaptain(early.career,'survey'),seed===8)
  assert.ok(nextCaptain(early.career,'replacement'))
  assert.deepEqual(loadCaptain(memory(early.raw)).career,early.career)
})

test('Earlier committed sail, stay and ending packets keep their original reports',()=>{
  const old=JSON.parse(readFileSync(new URL('./docs/evidence/port-relief/legacy.json',import.meta.url)))
  for(const packets of Object.values(old))for(const raw of packets){
    const loaded=loadCaptain(memory(raw))
    assert.ok(loaded.career)
    assert.equal(loaded.raw,raw)
    assert.equal(reliefNews(loaded.career),'')
    assert.ok(!serviceHistory(loaded.career).some(e=>e.second===900))
  }
})

test('Continue opens the saved port report before any new departure or write',t=>{
  const evidence=name=>JSON.parse(readFileSync(new URL('./docs/evidence/'+name+'.json',import.meta.url)))
  let raw,focus,report
  const storage={getItem:()=>raw,setItem:()=>assert.fail('Continue wrote a journal')}
  const document={getElementById:id=>({focus(){focus=id}})}
  for(const [key,value] of Object.entries({document,localStorage:storage})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
  }
  const flow=captainFlow((_,html)=>{report=html},()=>assert.fail('Unexpected sailing'),()=>'')
  for(const [packet,expected,notice] of [
    [evidence('port-relief/after').runs[0].raw,'reviewOrders',/Lark is due/],
    [evidence('late-return/report').fixtures[86401],'waitAccord',/Still at sea/],
    [evidence('reid-accord/report').checkpoints.port,'waitAccord',/Reykjavík talks/]
  ]){
    raw=packet
    report=focus=null
    flow.resume()
    assert.match(report,/id="portReport"/)
    assert.match(report,notice)
    assert.equal(focus,expected)
    assert.equal(report.includes('id="reviewOrders"'),expected==='reviewOrders')
  }
})
