import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order} from './sim.js'
import {saveBattle,loadBattle} from './single-check.js'
import {inspectionSnapshot,rememberInspection,restoredChart} from './inspection-save.js'

const points=[{x:0,y:0},{x:-3000,y:4000}]
const empty={id:null,points:[],label:''}

function fixture(region=2){
  const mode='ocean172-'+region
  const state=startEncounter(1987,false,0,true,mode,'manual')
  const inputs=[[0,mode,0,'manual']]
  const entries=new Map()
  const storage={
    getItem:key=>entries.get(key)??null,
    setItem:(key,value)=>entries.set(key,value),
    removeItem:key=>entries.delete(key)
  }
  assert.ok(saveBattle(state,inputs,undefined,storage))
  const slot=loadBattle(storage)
  const id=state.battle.convoy.members[0].id
  const read=()=>restoredChart(loadBattle(storage),inspectionSnapshot(storage))
  return {state,storage,slot,id,inputs,read}
}

test('each region restores its own line with or without an inspected vessel',()=>{
  for(const region of [0,1,2,3]){
    const {state,id,storage,slot,read}=fixture(region)
    assert.deepEqual(read(),empty)
    for(const subject of [null,id]){
      assert.ok(rememberInspection(state,subject,storage,points))
      assert.deepEqual(read(),{id:subject,points,label:'5.00 km'})
      assert.equal(loadBattle(storage).raw,slot.raw)
      assert.deepEqual(loadBattle(storage).state,slot.state)
    }
    assert.deepEqual(restoredChart(fixture((region+1)%4).slot,inspectionSnapshot(storage)),empty)
    assert.ok(rememberInspection(state,null,storage,[]))
    assert.deepEqual(read(),empty)
  }
})

test('legacy inspection, malformed line and absent subject are independent',()=>{
  const {slot,id}=fixture()
  const decode=fields=>restoredChart(slot,JSON.stringify({raw:slot.raw,...fields}))
  assert.deepEqual(decode({id}),{...empty,id})
  assert.deepEqual(decode({id,points:[null,points[0]]}),{...empty,id})
  assert.deepEqual(decode({id:'missing',points}),{id:null,points,label:'5.00 km'})
  assert.deepEqual(restoredChart(slot,'{'),empty)
})

test('changed orders and recovery cannot borrow an annotation from another checkpoint',()=>{
  const {state,inputs,slot,storage,read}=fixture()
  assert.ok(rememberInspection(state,null,storage,points))
  order(state,'speed',8)
  inputs.push([0,'speed',8])
  assert.ok(saveBattle(state,inputs,slot.raw,storage))
  assert.deepEqual(read(),empty)
  storage.setItem('abyss.single.1','damaged')
  assert.equal(loadBattle(storage).recovered,true)
  assert.deepEqual(read(),empty)
})

test('quota failure during replacement discards stale points without damaging the save',()=>{
  const {state,storage,slot,read}=fixture()
  assert.ok(rememberInspection(state,null,storage,points))
  storage.setItem=()=>{throw Error('quota')}
  assert.equal(rememberInspection(state,null,storage,[...points].reverse()),false)
  assert.deepEqual(read(),empty)
  assert.equal(loadBattle(storage).raw,slot.raw)
})

test('clear and replacement also work when storage allows overwrite but refuses removal',()=>{
  const {state,storage,read}=fixture()
  assert.ok(rememberInspection(state,null,storage,points))
  storage.removeItem=()=>{throw Error('remove unavailable')}
  assert.ok(rememberInspection(state,null,storage,[]))
  assert.deepEqual(read(),empty)
  assert.ok(rememberInspection(state,null,storage,points))
  assert.deepEqual(read().points,points)
  storage.setItem=()=>{throw Error('read only')}
  assert.equal(rememberInspection(state,null,storage,[]),false)
})

test('recovery restores only the rotated checkpoint’s own subject and line',()=>{
  const {state,inputs,id,slot,storage,read}=fixture()
  assert.ok(rememberInspection(state,id,storage,points))
  order(state,'speed',8)
  inputs.push([0,'speed',8])
  assert.ok(saveBattle(state,inputs,slot.raw,storage))
  assert.ok(rememberInspection(state,null,storage,[...points].reverse()))
  assert.deepEqual(read(),{id:null,points:[...points].reverse(),label:'5.00 km'})
  // Replacing only the latest annotation must leave the backup intact.
  assert.ok(rememberInspection(state,null,storage,[]))
  assert.deepEqual(read(),empty)
  storage.setItem('abyss.single.1','damaged')
  assert.equal(loadBattle(storage).raw,slot.raw)
  assert.deepEqual(read(),{id,points,label:'5.00 km'})
  storage.setItem('abyss.single.1.backup',fixture(1).slot.raw)
  assert.deepEqual(read(),empty)
})

test('constrained storage prioritizes the primary annotation over the backup',()=>{
  const {state,inputs,id,slot,storage,read}=fixture()
  assert.ok(rememberInspection(state,id,storage,points))
  order(state,'speed',8)
  inputs.push([0,'speed',8])
  assert.ok(saveBattle(state,inputs,slot.raw,storage))
  const write=storage.setItem
  storage.setItem=(key,value)=>{
    if(key.endsWith('.inspection')&&JSON.parse(value).backup)throw Error('quota')
    write(key,value)
  }
  assert.ok(rememberInspection(state,id,storage,[...points].reverse()))
  assert.deepEqual(read(),{id,points:[...points].reverse(),label:'5.00 km'})
  storage.setItem('abyss.single.1','damaged')
  assert.deepEqual(read(),empty)
})

test('clearing the line after saving a recovery cannot resurrect the older line',()=>{
  const {state,inputs,slot,storage,read}=fixture()
  assert.ok(rememberInspection(state,null,storage,points))
  order(state,'speed',8)
  inputs.push([0,'speed',8])
  assert.ok(saveBattle(state,inputs,slot.raw,storage))
  assert.ok(rememberInspection(state,null,storage,[]))
  storage.setItem('abyss.single.1','damaged')
  const recovered=loadBattle(storage)
  assert.deepEqual(read().points,points)
  assert.ok(saveBattle(recovered.state,recovered.inputs,recovered.raw,storage))
  assert.ok(rememberInspection(recovered.state,null,storage,[]))
  assert.ok(saveBattle(state,inputs,recovered.raw,storage))
  assert.ok(rememberInspection(state,null,storage,[]))
  storage.setItem('abyss.single.1','damaged')
  assert.deepEqual(read(),empty)
})
