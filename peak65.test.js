import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {full} from './integrity.js'

function firstBreach(){
  const s=startEncounter(1987,false,0,false)
  for(let i=0;i<75;i++)step(s)
  assert.equal(s.battle.lastOwn,75)
  return s
}

test('01:15 · a 5% peak and three paired patch plans finish dry with different water histories',()=>{
  const s=firstBreach(),before=structuredClone(s)
  for(const [job,peak,peakAt] of [[-1,30,30],[0,30,30],[1,15,30],[2,29,29]]){
    const view=waterPreview(s,'patch',job)
    assert.deepEqual(s,before)
    assert.equal(view.peak,peak)
    assert.equal(view.peakAt,peakAt)
    assert.equal(view.own.water,0)
    if(job===-1)assert.equal(view.peak*100/full,5)
    const live=structuredClone(s)
    assert.ok(order(live,'support',job))
    assert.ok(order(live,'patch'))
    const readings=[live.battle.own.water]
    for(let i=0;i<60;i++){
      step(live)
      readings.push(live.battle.own.water)
    }
    // Stores completes on tick 30, so its transient pre-drain value is excluded.
    assert.equal(view.peak,Math.max(...readings))
    assert.equal(view.peakAt,readings.indexOf(view.peak))
    assert.equal(view.own.water,readings.at(-1))
  }
})

test('initial water counts when draining and repeated maxima retain the first offset',()=>{
  const s=firstBreach()
  for(let i=0;i<10;i++)step(s)
  const before=structuredClone(s)
  for(const [action,job,peak,peakAt] of [['pump',-1,10,0],[undefined,2,39,29]]){
    const view=waterPreview(s,action,job)
    assert.equal(view.peak,peak)
    assert.equal(view.peakAt,peakAt)
  }
  assert.deepEqual(s,before)
  while(s.time<159)step(s)
  const holding=waterPreview(s,'pump')
  assert.equal(holding.own.water,s.battle.own.water)
  assert.equal(holding.peak,s.battle.own.water)
  assert.equal(holding.peakAt,0)
})

test('a truncated projection includes its final tick and never forecasts past the limit',()=>{
  const s=firstBreach()
  s.deadline=s.time+12
  const view=waterPreview(s)
  assert.equal(view.peak,12)
  assert.equal(view.peakAt,12)
})

test('04:06 · flooding returns only the loss offset, including a last-tick loss',()=>{
  const s=firstBreach()
  for(let t=75;t<246;t++){
    if(t===159||t===241)assert.ok(order(s,'pump'))
    if(t===218)assert.ok(order(s,'support',2))
    step(s)
  }
  const before=structuredClone(s)
  assert.deepEqual(waterPreview(s,undefined,-1),{lost:48})
  assert.deepEqual(waterPreview(s,1,-1),{lost:60})
  const paired=waterPreview(s,1,2)
  assert.equal(paired.peak,462)
  assert.equal(paired.peakAt,59)
  assert.equal(paired.own.water,290)
  assert.deepEqual(s,before)
})

import {damageSheet} from './damage-sheet.js'
test('the comparison distinguishes work past deadline and limits decision time',()=>{
  const s=firstBreach()
  s.deadline=s.time+12
  const html=damageSheet(s,false,'main',0)
  assert.match(html,/12s to choose after resuming/)
  assert.match(html,/Support cannot finish · 12s to deadline/)
  assert.match(html,/Patch Helm<\/button><span>Past deadline/)
  assert.match(html,/Repair Helm<\/button><span>Past deadline/)
  assert.match(damageSheet(s,false,'support'),/15s · Past deadline/)
  s.deadline=s.time+30
  assert.doesNotMatch(damageSheet(s),/Patch Helm<\/button><span>Past deadline/)
})
