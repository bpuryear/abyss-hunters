import test from 'node:test'
import assert from 'node:assert/strict'
import {stormDrill,record,decodeBattle,encodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {projectHold,passageWindows} from './passage-window.js'
import {damageSheet,repairStop} from './damage-sheet.js'

function issue({state,inputs},key){
  assert.equal(order(state,key),true)
  record(inputs,state,key)
  assert.deepEqual(inputs.at(-1),[state.time,key,null])
}

function restore({state,inputs}){
  const replay=decodeBattle(encodeBattle(state,inputs))
  assert.deepEqual(replay.state,state)
  assert.deepEqual(replay.inputs,inputs)
  return replay
}

function advance(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
}

test('Sealed #45 · restart survives replay and takes effect on the final repair tick',()=>{
  const run=stormDrill()
  assert.equal(run.state.time,240)
  assert.equal(run.state.hull,46)
  issue(run,'repairResume')
  assert.equal(run.state.repairing,60)
  assert.equal(run.state.repairs,1)
  advance(run.state,270)
  const replay=restore(run)
  const s=replay.state
  advance(s,299)
  assert.equal(s.repairing,1)
  assert.equal(s.targetSpeed,0)
  step(s)
  assert.equal(s.repairing,0)
  assert.equal(s.speed,0)
  assert.equal(s.targetSpeed,16)
  assert.equal(s.hull,71)
  assert.equal(s.repairs,1)
  const resumed=restore(replay).state
  assert.equal(order(resumed,'cancelResume'),false)
  step(resumed)
  assert.ok(resumed.speed>0)
  while(!resumed.result)step(resumed)
  assert.equal(resumed.result,'win')
  assert.equal(resumed.time,1293)
  assert.equal(resumed.battle.plan.seconds,12)
})

test('Sealed #45 · cancelling at 04:59 keeps repair progress and survives reload',()=>{
  const run=stormDrill()
  issue(run,'repairResume')
  advance(run.state,299)
  const replay=restore(run)
  issue(replay,'cancelResume')
  const s=restore(replay).state
  assert.equal(s.repairing,1)
  assert.equal(order(s,'cancelResume'),false)
  step(s)
  assert.equal(s.hull,71)
  assert.equal(s.targetSpeed,0)
  assert.equal(s.repairs,1)
  advance(s,310)
  assert.equal(s.speed,0)
  while(!s.result)step(s)
  assert.equal(s.result,'loss')
})

test('existing v15 ordinary repair journal remains stopped until a separate speed order',()=>{
  const raw='[15,45,270,[[0,"ocean112",0,"auto"],[0,"depth",0],[60,"speed",0],[180,"speed",16],[225,"depth",38],[240,"repair",null]],1602245416]'
  const {state:s,inputs}=decodeBattle(raw)
  assert.equal(encodeBattle(s,inputs),raw)
  assert.equal(order(s,'cancelResume'),false)
  advance(s,301)
  assert.equal(s.hull,71)
  assert.equal(s.targetSpeed,0)
  assert.equal(s.speed,0)
  order(s,'speed',16)
  step(s)
  assert.ok(s.speed>0)
})

test('unavailable repair and restart orders leave the boat and stores untouched',()=>{
  const initial=stormDrill().state
  for(const change of [
    s=>{s.repairs=0},
    s=>{s.hull=100},
    s=>{s.battle.secured=undefined},
    s=>{s.battle.ocean112=false},
    s=>{s.battle.duty=undefined},
    s=>{s.battle.duty.mode="recall"},
    s=>{s.battle.own.drive=1},
    s=>{s.result='loss'},
    s=>order(s,'repair')
  ]){
    const s=structuredClone(initial)
    change(s)
    const before=structuredClone(s)
    assert.equal(order(s,'repairResume'),false)
    assert.deepEqual(s,before)
  }
})

test('forecast and Damage previews preserve the live restart and reflect cancellation',()=>{
  const run=stormDrill()
  issue(run,'repairResume')
  const s=run.state
  advance(s,270)
  function preview(finish){
    const before=structuredClone(s)
    const route=projectHold(s,passageWindows(s))
    assert.equal(route.finish,finish)
    assert.ok(repairStop(s)>0)
    damageSheet(s)
    assert.deepEqual(s,before)
  }
  preview(1293)
  issue(run,'cancelResume')
  preview(undefined)
})

test('the journal rejects non-null payloads and out-of-sequence restart orders',()=>{
  const run=stormDrill()
  const {state,inputs}=run
  function invalid(key,value){
    const journal=[...inputs,[state.time,key,value]]
    assert.throws(()=>encodeBattle(state,journal),/did not replay/)
  }
  invalid('cancelResume',null)
  issue(run,'repairResume')
  invalid('repairResume',null)
  invalid('cancelResume',16)
  issue(run,'cancelResume')
  invalid('cancelResume',null)
})
