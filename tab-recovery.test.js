import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpointTab,readTab,consumeTab,record,decodeBattle} from './single-check.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function memory(){
  const entries=new Map([['abyss.single.1','manual'],['abyss.single.1.backup','prior']])
  return {entries,getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)}
}
const opening=()=>decodeBattle('[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]')

test('tab replacement and consumption leave manual slots alone, even at the same tick',()=>{
  const storage=memory(),manual=new Map(storage.entries)
  const {state,inputs}=opening()
  assert.ok(checkpointTab(state,inputs,storage))
  const old=readTab(storage)
  order(state,'speed',10)
  record(inputs,state,'speed',10)
  assert.ok(checkpointTab(state,inputs,storage))
  assert.equal(consumeTab(old,storage),false)
  const slot=readTab(storage)
  assert.deepEqual(slot.replay.state,state)
  assert.ok(consumeTab(slot,storage))
  assert.equal(readTab(storage),null)
  assert.deepEqual(storage.entries,manual)
})

test('reject incomplete journals, divergence, damaged data and unavailable storage',()=>{
  const storage=memory(),{state,inputs}=opening()
  assert.ok(checkpointTab(state,inputs,storage))
  const value=readTab(storage).value
  const denied={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}}
  assert.equal(checkpointTab(state,inputs,denied),false)
  assert.equal(readTab(denied),null)
  assert.equal(consumeTab({value},denied),false)
  for(const raw of [value.slice(0,-1),'bad',value+'0','|{}']){
    assert.equal(readTab({getItem:()=>raw}),null)
  }
  assert.equal(checkpointTab({...state,result:'loss'},inputs,storage),false)
  assert.equal(checkpointTab(startEncounter(7,false,0,true,'ocean199-2','manual'),inputs,storage),false)
  assert.equal(checkpointTab(state,Array(16385),storage),false)
  assert.equal(readTab(storage).value,value)
  order(state,'speed',10)
  assert.ok(checkpointTab(state,inputs,storage))
  assert.equal(readTab(storage),null)
})

test('resume a long patrol at 119:59 with a pending order and finish the same final tick',()=>{
  const mode='ocean207-2'
  const s=startEncounter(7,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']],storage=memory()
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  while(s.time<7199&&!s.result){step(s);respond(s)}
  assert.equal(s.time,7199)
  assert.ok(order(s,'selectExit'))
  record(inputs,s,'selectExit')
  const before=structuredClone(s)
  assert.ok(checkpointTab({...s,followNotice:{text:'Transient'}},inputs,storage))
  const {state,review}=readTab(storage).replay
  assert.deepEqual(state,before)
  assert.equal(review.length,7200)
  step(s)
  step(state)
  assert.ok(state.result)
  assert.deepEqual(state,s)
})

test('only skip an unchanged, still accessible backup when preserving an interrupted patrol',t=>{
  const local=memory(),tab=memory(),{state,inputs}=opening()
  const source={current:'manual',prior:'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'}
  local.setItem('abyss.single.1.backup',source.prior)
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:local})
  t.after(()=>{
    if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor)
    else delete globalThis.localStorage
  })
  const changed=opening()
  order(changed.state,'speed',10)
  record(changed.inputs,changed.state,'speed',10)
  assert.ok(checkpointTab(changed.state,changed.inputs,tab,source))
  assert.equal(checkpointTab(state,inputs,tab,source),false)
  assert.equal(readTab(tab).replay.state.targetSpeed,10)
  local.setItem('abyss.single.1','changed in another tab')
  assert.ok(checkpointTab(state,inputs,tab,source))
  assert.equal(readTab(tab).replay.state.targetSpeed,9)
})
