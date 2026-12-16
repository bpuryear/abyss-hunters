import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {loadBattle,saveBattle} from './single-check.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,time)
  assert.ok(!s.result)
}

function resume(state,inputs){
  const data=new Map()
  const storage={
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,value),
    removeItem:key=>data.delete(key)
  }
  assert.equal(saveBattle(state,inputs,undefined,storage),true)
  const restored=loadBattle(storage)
  assert.equal(restored.recovered,false)
  assert.deepEqual(restored.inputs,inputs)
  assert.deepEqual(restored.state,state)
  return restored.state
}

function schedule(s){
  const {terminal,shuttle,cargoPending}=s.battle.convoy
  return {calls:terminal.calls,shuttle,cargoPending}
}

test('fresh checkpoints retain the berth queue and cargo transfer through delivery',()=>{
  const inputs=[[0,'ocean207-2',0,'manual'],[0,'speed',0]]
  const live=startEncounter(7,false,0,true,'ocean207-2','manual')
  live.battle.wake.automatic=true
  order(live,'speed',0)
  advance(live,1320)
  const queued=schedule(live)
  const tug=queued.calls.find(call=>call.id==='G3')
  assert.ok(tug.at<=live.time&&live.time<tug.start)
  assert.ok(queued.cargoPending)
  assert.equal(queued.shuttle.due,1680)
  assert.equal(queued.shuttle.departure,tug.end)
  assert.equal(tug.end,1755)
  let restored=resume(live,inputs)
  // A third captain leaves the same queue behind on a different course.
  const moving=structuredClone(restored)
  order(moving,'heading',90)
  order(moving,'speed',3)
  function compare(time){
    for(const s of [live,restored,moving])advance(s,time)
    assert.deepEqual(restored,live)
    assert.deepEqual(schedule(moving),schedule(live))
    return schedule(live)
  }
  assert.ok(compare(1634).cargoPending)
  const loaded=compare(1635)
  assert.equal(loaded.shuttle.cargoAt,1635)
  assert.equal(loaded.shuttle.departure,tug.end+180)
  assert.deepEqual(loaded.calls,[...queued.calls.slice(0,2),{...tug,end:1935}])
  assert.ok(loaded.shuttle.cargo&&!loaded.cargoPending)
  assert.ok(loaded.shuttle.departure>loaded.shuttle.due)
  assert.equal(loaded.shuttle.sailing,false)
  restored=resume(restored,inputs)
  const departure=loaded.shuttle.departure
  assert.equal(compare(departure-1).shuttle.sailing,false)
  const sailing=compare(departure).shuttle
  assert.ok(sailing.sailing&&sailing.cargo)
  assert.equal(sailing.destination,'south')
  assert.ok(compare(3435).shuttle.sailing)
  const delivered=compare(3436).shuttle
  assert.equal(delivered.delivered,true)
  assert.equal(delivered.cargoAt,1635)
  assert.equal(delivered.destination,'north')
  assert.ok(!delivered.cargo)
  assert.notEqual(moving.targetHeading,live.targetHeading)
  assert.ok(Math.hypot(moving.x-live.x,moving.y-live.y)>1000)
})
