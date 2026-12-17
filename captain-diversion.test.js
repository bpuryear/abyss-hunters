import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {laneReadout} from './watch-line.js'
import {careerTask} from './captain-watch.js'
import {blocked} from './traffic.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'

test('North Haven diversion interrupts East access and releases the hold at 06:35 after replay',()=>{
  const s=startCareerPatrol('onward'),inputs=[[0,'ocean207-2',0,'manual']]
  function helm(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function until(state,time){
    while(!state.result&&state.time<time){step(state);respond(state)}
    assert.equal(state.time,time)
  }
  helm('heading',22)
  helm('speed',6)
  until(s,1799)
  assert.ok(!blocked(s))
  until(s,1800)
  assert.equal(blocked(s),true)
  assert.equal(careerTask(s).task,'East exit closed')
  assert.match(laneReadout(s,'main').text,/North Haven traffic · 05:00 left/)
  assert.ok(!laneReadout(s,'alternate').closed)
  until(s,1870)
  helm('speed',0)
  until(s,2099)
  const resumed=decodeBattle(encodeBattle(s,inputs),'onward').state
  for(const state of [s,resumed]){
    assert.ok(Math.hypot(state.x-state.goal.x,state.y-state.goal.y)<state.goal.radius)
    assert.equal(state.battle.plan.seconds,0)
    assert.match(laneReadout(state,'main').text,/00:01 left/)
    until(state,2100)
    assert.ok(!blocked(state))
    assert.equal(state.battle.plan.seconds,1)
    until(state,2111)
    assert.equal(state.result,'win')
    assert.equal(state.log.filter(line=>line.includes('East exit reopened')).length,1)
  }
  assert.deepEqual(s,resumed)
})

test('the same clock window on 18 June does not close East or stop the patrol',()=>{
  const s=startCareerPatrol('ferry')
  while(s.time<2700&&!s.result){
    step(s);respond(s)
    if(s.time===1900)assert.ok(!blocked(s))
  }
  assert.equal(s.result,null)
  assert.equal(s.time,2700)
})
