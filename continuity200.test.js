import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

for(const region of [0,1,2,3])test('regional patrol '+region+' carries crew work and civilian schedules across two successive restarts',()=>{
  const mode='ocean199-'+region
  const launch=()=>({state:startEncounter(7,false,0,true,mode,'manual'),inputs:[[0,mode,0,'manual']]})
  const live=launch()
  let split=launch()

  function advance(to){
    for(const {state} of [live,split]){
      while(state.time<to&&!state.result){
        step(state)
        if(!state.result)respond(state)
      }
      assert.equal(state.time,to)
      assert.ok(!state.result)
    }
    assert.deepEqual(split.state,live.state)
    assert.deepEqual(split.inputs,live.inputs)
  }
  function issue(key,value){
    for(const {state,inputs} of [live,split]){
      const accepted=order(state,key,value)
      if(key==='survey')assert.ok(accepted)
      if(key==='speed')assert.equal(state.targetSpeed,value)
      if(key==='heading')assert.equal(state.targetHeading,value)
      record(inputs,state,key,value)
    }
  }
  function restart(){
    const raw=encodeBattle(split.state,split.inputs)
    split=decodeBattle(raw)
    assert.ok(split)
    assert.deepEqual(split.state,live.state)
    assert.deepEqual(split.inputs,live.inputs)
    assert.equal(encodeBattle(split.state,split.inputs),raw)
  }

  issue('speed',0)
  advance(107)
  issue('survey','Visual')
  advance(118)
  assert.ok(split.state.battle.observation)
  assert.equal(split.state.battle.convoy.splitAt,undefined)
  restart()
  advance(119)
  assert.equal(split.state.battle.convoy.splitAt,119)
  assert.deepEqual(split.state.battle.reports166.map(r=>r.time),[119])

  issue('heading',85)
  advance(547)
  issue('survey','Visual')
  advance(558)
  assert.ok(split.state.battle.observation)
  assert.equal(split.state.battle.convoy.arrivedAt,undefined)
  restart()
  advance(559)
  assert.equal(split.state.battle.convoy.arrivedAt,559)
  const {x,y}=split.state
  issue('speed',8)
  advance(630)
  assert.ok(Math.hypot(split.state.x-x,split.state.y-y)>100)
  assert.deepEqual(split.state.battle.reports166.map(r=>r.time),[559,119])
  assert.equal(encodeBattle(split.state,split.inputs),encodeBattle(live.state,live.inputs))
})
