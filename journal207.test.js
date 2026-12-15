import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'

// Supply valid checksums even when testing a mismatched version and brief.
function packet(version,mode,helm='manual'){
  const fields=[version,7,0,[[0,mode,0,helm],[0,'speed',0]]]
  let hash=2166136261
  for(const c of JSON.stringify(fields))hash=Math.imul(hash^c.charCodeAt(0),16777619)
  return JSON.stringify([...fields,hash>>>0])
}

test('shuttle journals require automatic crew, manual helm and a matching region',()=>{
  for(let i=0;i<4;i++){
    const mode='ocean207-'+i
    const raw=packet(101+i,mode)
    const {state,inputs}=decodeBattle(raw)
    assert.equal(state.battle.convoy.shuttle207,true)
    assert.equal(state.battle.wake.automatic,true)
    assert.equal(state.battle.patrol204,true)
    assert.equal(state.battle.relief164,i)
    assert.equal(encodeBattle(state,inputs),raw)
    for(const version of [51+i,97+i,101+(i+1)%4,151+i]){
      assert.equal(decodeBattle(packet(version,mode)),null)
    }
    assert.equal(decodeBattle(packet(101+i,'ocean204-'+i)),null)
    assert.equal(decodeBattle(packet(101+i,mode,'auto')),null)
    const prior=packet(97+i,'ocean204-'+i)
    const old=decodeBattle(prior)
    assert.equal(old.state.battle.convoy.shuttle207,undefined)
    assert.equal(encodeBattle(old.state,old.inputs),prior)
  }
})

test('old patrol stays docked after loading its original 30-minute checkpoint',()=>{
  const raw='[99,7,1800,[[0,"ocean204-2",0,"manual"],[0,"speed",0]],2112981115]'
  const {state,inputs}=decodeBattle(raw)
  const group=state.battle.convoy
  assert.equal(group.shuttle207,undefined)
  assert.deepEqual(group.members.map(v=>[v.name,v.speed]),[['Fjord',0],['Bergen',0],['Puffin',0]])
  assert.equal(encodeBattle(state,inputs),raw)
})

test('civilian schedules match continuous play through three successive patrol reloads',()=>{
  function launch(){
    const state=startEncounter(7,false,0,true,'ocean207-2','manual')
    state.battle.wake.automatic=true
    order(state,'speed',0)
    return {state,inputs:[[0,'ocean207-2',0,'manual'],[0,'speed',0]]}
  }
  const live=launch()
  let restored=launch()
  for(const time of [1400,1800,3600,3610]){
    for(const {state} of [live,restored]){
      while(state.time<time&&!state.result){
        step(state)
        if(!state.result)respond(state)
      }
      assert.equal(state.time,time)
      assert.ok(!state.result)
    }
    assert.deepEqual(restored.state,live.state)
    if(time===3610)break
    const raw=encodeBattle(restored.state,restored.inputs)
    assert.equal(JSON.parse(raw)[0],103)
    restored=decodeBattle(raw)
    assert.deepEqual(restored.inputs,live.inputs)
    assert.deepEqual(restored.state,live.state)
    assert.equal(restored.review.length,time+1)
    const {shuttle}=restored.state.battle.convoy
    assert.equal(shuttle.destination,time===3600?"north":"south")
    if(time===1400){
      assert.equal(restored.state.battle.convoy.cargoPending,true)
      assert.equal(shuttle.departure,1755)
    }else if(time<3600){
      assert.equal(shuttle.cargo,true)
      assert.ok(shuttle.departure>shuttle.due)
    }
  }
})
