import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'
import {publicFrame} from './playback.js'
import {reviewFrame} from './review.js'

function launch(){
  const mode='ocean207-2'
  const state=startEncounter(7,false,0,true,mode,'manual')
  state.battle.wake.automatic=true
  return {state,inputs:[[0,mode,0,'manual']]}
}

test('two Long patrol restarts preserve crew reports, helm and shuttle timing through two hours',()=>{
  const live=launch()
  let split=launch()

  function compare(){
    assert.deepEqual(split.inputs,live.inputs)
    assert.deepEqual(publicFrame(split.state),publicFrame(live.state))
    assert.deepEqual(reviewFrame(split.state),reviewFrame(live.state))
    assert.deepEqual(split.state,live.state)
  }
  function advance(to){
    for(const {state} of [live,split]){
      while(state.time<to&&!state.result){
        step(state)
        if(!state.result)respond(state)
      }
      assert.equal(state.time,to)
      if(to<7200)assert.ok(!state.result)
    }
    compare()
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
    compare()
    assert.equal(encodeBattle(split.state,split.inputs),raw)
    assert.equal(split.review.length,live.state.time+1)
    assert.deepEqual(split.review.at(-1),reviewFrame(live.state))
  }

  issue('speed',0)
  // Finish an observation on the assignment deadline while the tug is delayed.
  advance(1308)
  issue('survey','Visual')
  advance(1319)
  assert.equal(live.state.battle.observation.until,1320)
  assert.equal(live.state.battle.convoy.shuttle.departure,1755)
  restart()
  advance(1320)
  assert.equal(live.state.battle.expiredAt,1320)
  assert.equal(live.state.battle.reports166[0].time,1320)

  issue('heading',70)
  issue('speed',6)
  advance(1440)
  assert.ok(live.state.speed>5)
  issue('speed',0)

  // Recover mid-turn one second before a later departure and report coincide.
  advance(5402)
  issue('heading',250)
  issue('speed',6)
  advance(5448)
  issue('survey','Radar')
  advance(5459)
  assert.notEqual(live.state.heading,live.state.targetHeading)
  assert.equal(live.state.battle.observation.until,5460)
  assert.equal(live.state.battle.convoy.shuttle.departure,5460)
  assert.equal(live.state.battle.convoy.shuttle.sailing,false)
  restart()
  advance(5460)
  assert.equal(live.state.battle.convoy.shuttle.sailing,true)
  assert.deepEqual(live.state.battle.reports166.map(r=>r.time),[5460,1320])
  issue('speed',0)
  advance(7199)
  advance(7200)
  assert.equal(live.state.reason,'Two-hour patrol limit reached.')
})
