import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,retryAt,record} from './single-check.js'
import {reviewFrame,outcomeLine} from './review.js'
import {dutyText,dutyEvent} from './patrol-duty.js'
import {eventReadout} from './watch-line.js'

for(const seed of [1,1987])test('Sealed patrol '+seed+' · the dispatch survives reload and retry',()=>{
  const s=startEncounter(seed,true,0,true,'sealed','auto')
  const log=[[0,'sealed',1,'auto']]
  const tick=()=>{step(s);respond(s)}
  const advance=t=>{while(!s.result&&s.time<t)tick()}
  advance(59)
  assert.equal(s.battle.rival,'Sealed orders')
  assert.equal(dutyEvent(s),'')
  assert.match(dutyText(s),/pending/)
  assert.match(eventReadout(s).title,/Inside/)
  const before=reviewFrame(s)
  const raw=encodeBattle(s,log)
  assert.equal(JSON.parse(raw)[0],8)
  const copy=decodeBattle(raw)
  tick()
  step(copy.state)
  respond(copy.state)
  assert.deepEqual(copy.state,s)
  assert.equal(reviewFrame(s).dispatch,dutyEvent(s))
  const recall=seed===1
  assert.match(dutyEvent(s),recall?/cancelled/:/confirmed/)
  assert.match(eventReadout(s).title,recall?/Outside/:/Inside/)
  if(!recall){order(s,'speed',0);record(log,s,'speed',0)}
  advance(180)
  assert.equal(s.battle.secured,180)
  assert.deepEqual(decodeBattle(encodeBattle(s,log)).state,s)
  if(!recall){order(s,'speed',16);record(log,s,'speed',16)}
  advance(s.deadline)
  const retry=retryAt(s,log,before)
  assert.deepEqual(retry.state,decodeBattle(raw).state)
  assert.equal(retry.inputs.length,1)
})
test('missed handover is recorded as a station error, never a false timeout',()=>{
  const s=startEncounter(1987,true,0,true,'sealed','auto')
  while(!s.result)step(s)
  assert.equal(s.time,180)
  assert.match(outcomeLine(s,[reviewFrame(s)]),/Handover missed/)
})

import {planChart} from './plan-chart.js'
import {planFor} from './planner.js'
test('duty planner shows the unchanged-helm position at 03:00 without revealing dispatch',()=>{
  for(const helm of ['manual','auto'])for(const outer of [false,true]){
    const p=planFor(1987,'crossing',{outer,helm})
    const s=startEncounter(1987,outer,0,true,'sealed',helm)
    while(s.time<180)step(s)
    const svg=planChart(p,outer,true)
    assert.ok(svg.includes(Math.ceil(Math.hypot(s.x,s.y))+' m from start'))
    assert.doesNotMatch(svg,/Relief|Recall|NaN/)
    assert.doesNotMatch(planChart(p,outer),/03:00 estimate/)
  }
})
