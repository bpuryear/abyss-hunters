import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order} from './sim.js'
import {saveBattle,loadBattle} from './single-check.js'
import {rememberInspection,restoredInspection} from './inspection-save.js'

function fixture(){
  const s=startEncounter(7,false,0,true,'kelda155','auto')
  const data=new Map()
  const storage={
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,value),
    removeItem:key=>data.delete(key)
  }
  const inputs=[[0,'kelda155',0,'auto']]
  assert.ok(saveBattle(s,inputs,undefined,storage))
  const id=s.battle.convoy.members[1].id
  return {s,inputs,storage,id,slot:loadBattle(storage)}
}

test('remember only a present convoy subject without changing battle selection or orders',()=>{
  const {s,id,storage,slot}=fixture()
  assert.equal(restoredInspection(slot,storage),null)
  for(const invalid of [null,'C04',42,'G99']){
    rememberInspection(s,id,storage)
    assert.equal(restoredInspection(loadBattle(storage),storage),id)
    rememberInspection(s,invalid,storage)
    assert.equal(restoredInspection(slot,storage),null)
  }
  assert.equal(loadBattle(storage).raw,slot.raw)
  assert.deepEqual(loadBattle(storage).state,slot.state)
})

test('same seed and time with a different order cannot inherit inspection, even on backup recovery',()=>{
  const {s,id,storage,slot,inputs}=fixture()
  rememberInspection(s,id,storage)
  assert.equal(restoredInspection(slot,storage),id)
  assert.ok(order(s,'withdraw'))
  inputs.push([0,'withdraw',null])
  assert.ok(saveBattle(s,inputs,slot.raw,storage))
  assert.equal(restoredInspection(loadBattle(storage),storage),null)
  storage.setItem('abyss.single.1','damaged')
  const recovered=loadBattle(storage)
  assert.equal(recovered.raw,slot.raw)
  assert.equal(recovered.recovered,true)
  assert.equal(restoredInspection(recovered,storage),null)
})

test('untrusted inspection data is checked against the restored roster',()=>{
  const {slot,storage}=fixture()
  for(const raw of ['{',JSON.stringify({raw:slot.raw,id:'Sable'}),JSON.stringify({raw:slot.raw,id:['G1']})]){
    storage.setItem('abyss.single.1.inspection',raw)
    assert.equal(restoredInspection(slot,storage),null)
  }
  assert.equal(restoredInspection({},storage),null)
})

test('blocked localStorage and quota failures do not compromise the journal',t=>{
  const {s,id,slot,storage}=fixture()
  rememberInspection(s,id,storage)
  storage.setItem=()=>{throw Error('quota')}
  rememberInspection(s,s.battle.convoy.members[0].id,storage)
  assert.equal(restoredInspection(slot,storage),null)
  assert.equal(loadBattle(storage).raw,slot.raw)
  assert.deepEqual(loadBattle(storage).state,slot.state)
  const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{
    if(prior)Object.defineProperty(globalThis,'localStorage',prior)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked')}})
  rememberInspection(s,id)
  assert.equal(restoredInspection(slot),null)
})
