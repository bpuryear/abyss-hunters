import test from 'node:test'
import {captainFlow} from './captain-flow.js'
import assert from 'node:assert/strict'
import {loadCaptain,saveWar} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {stocked} from './contact-watch.js'

// #371, comment 7819434410. Freeze both checksums independently of the current writer.
const selected=String.raw`{"career":{"version":2,"name":"Ames","seed":7},"journal":[{"mission":"raider","log":"[103,7,193,[[0,\"ocean207-2\",0,\"manual\"],[0,\"survey\",\"Sonar\"],[12,\"select\",\"C05\"],[12,\"prepare\",\"heavy\"],[36,\"fire\",null],[180,\"survey\",\"Sonar\"],[192,\"select\",\"C05\"]],232452962]"}],"check":2853000237}`
// Same orders saved just before the second Sonar draw, without the 192 s selection.
const pending=String.raw`{"career":{"version":2,"name":"Ames","seed":7},"journal":[{"mission":"raider","log":"[103,7,191,[[0,\"ocean207-2\",0,\"manual\"],[0,\"survey\",\"Sonar\"],[12,\"select\",\"C05\"],[12,\"prepare\",\"heavy\"],[36,\"fire\",null],[180,\"survey\",\"Sonar\"]],4057181770]"}],"check":3466724562}`

function resume(raw){
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  function load(){
    const slot=loadCaptain(storage)
    assert.ok(slot.career)
    return slot
  }
  function save(slot,{state,inputs}=slot.replay){
    const previous=slot.journal.slice(0,slot.reports.length)
    assert.ok(saveWar(slot.career,previous,state,inputs,slot.raw,storage).ok)
    return load()
  }
  return {load,save}
}

function tick(s){
  step(s)
  if(!s.result)respond(s)
}

test('Ames retains the old Kelda selection and renewal across repeated saves',()=>{
  const {load,save}=resume(selected)
  let slot=load()
  for(let i=0;i<2;i++){
    const {time,battle}=slot.replay.state
    assert.equal(time,193)
    assert.equal(battle.selected,'C05')
    assert.equal(battle.reportUntil.C05,372)
    slot=save(slot)
    assert.equal(slot.raw,selected)
  }
})

test('a pending old Sonar draw still reproduces the posted Ames packet',()=>{
  const {load,save}=resume(pending)
  const slot=save(load())
  assert.equal(slot.raw,pending)
  const {state,inputs}=slot.replay
  const b=state.battle
  assert.deepEqual(b.observation,{station:'Sonar',until:192})
  assert.equal(b.reportUntil.C05,192)
  tick(state)
  assert.equal(b.seen164.C05,true)
  assert.equal(b.reportUntil.C05,372)
  record(inputs,state,'select','C05')
  b.selected='C05'
  tick(state)
  assert.equal(save(slot).raw,selected)
})

test('a new sweep after an old return carries the loss and the spent Heavy round',()=>{
  const {load,save}=resume(selected)
  const slot=load()
  const {state,inputs}=slot.replay
  record(inputs,state,'guide')
  order(state,'guide')
  while(!state.result&&state.time<2200)tick(state)
  assert.equal(state.result,'win')
  const port=save(slot)
  const [report]=port.reports
  assert.deepEqual(report.sunk,['C05'])
  assert.equal(report.heavySpent,true)
  const sweep=startCareerPatrol('sweep',true,port.career.seed,false,false,false,false,report.sunk,report.heavySpent)
  const next=save(port,{state:sweep,inputs:[[0,'ocean207-2',0,'manual']]})
  assert.deepEqual(next.journal.map(row=>JSON.parse(row.log)[0]),[103,110])
  assert.deepEqual(next.reports,[report])
  for(const s of [sweep,next.replay.state]){
    assert.ok(!s.contacts.some(v=>v.id==='C05'))
    assert.equal(stocked(s.battle,'heavy'),false)
    assert.equal(stocked(s.battle,'single'),true)
  }
  assert.equal(save(next).raw,next.raw)
})

test('Continue checks the current bytes and never launches a consumed preview twice',t=>{
  let raw=pending,blocked=false
  const resumeButton={dataset:{}},launched=[],messages=[]
  const storage={
    getItem(){if(blocked)throw Error('storage unavailable');return raw},
    setItem(){assert.fail('Continue must not write')}
  }
  for(const [key,get] of Object.entries({document:()=>({getElementById:()=>resumeButton}),localStorage:()=>storage})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,get})
    t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
  }
  const flow=captainFlow(title=>messages.push(title),(_,__,r)=>launched.push(r))
  flow.refresh()
  assert.match(resumeButton.dataset.hint,/HMS Sable.*Intercept Kelda/)
  assert.match(resumeButton.dataset.hint,/East exit selected/)
  assert.match(resumeButton.dataset.hint,/Sonar report in 1 s/)
  assert.doesNotMatch(resumeButton.dataset.hint,/booked/)
  flow.resume()
  assert.equal(launched[0].state.time,191)
  launched[0].state.time++
  launched[0].inputs.length=0
  flow.resume()
  assert.equal(launched[1].state.time,191)
  assert.ok(launched[1].inputs.length)
  flow.refresh()
  raw=selected
  flow.resume()
  assert.equal(launched[2].state.time,193)
  flow.refresh()
  assert.doesNotMatch(resumeButton.dataset.hint,/report in|Track update in/i)
  for(const value of [null,'{','blocked','getter']){
    raw=pending
    flow.refresh()
    raw=value
    blocked=value==='blocked'
    if(value==='getter')Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('disabled')}})
    flow.resume()
    assert.equal(messages.pop(),'Campaign unavailable')
    assert.equal(launched.length,3)
    blocked=false
  }
})
