import test from 'node:test'
import assert from 'node:assert/strict'
import {step,order} from './sim.js'
import {startEncounter} from './planner.js'
import {canAssignStores,diversionBrief} from './diversion-brief.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {reviewFrame} from './review.js'
import {waterReadout} from './integrity.js'

function incident(seed=1278452648,crew=2){
  const s=startEncounter(seed,false,crew,true,'kelda147','auto')
  while(!s.result&&s.battle.cargo.state!=='Diverted')step(s)
  assert.equal(s.battle.cargo.state,'Diverted')
  return s
}
test('brief shows remaining jobs after filing and matches the next minute on both branches',()=>{
  for(const [seed,crew,left,idle,stores] of [[1278452648,2,0,35,14],[6,0,30,10,5]]){
    const s=incident(seed,crew),before=structuredClone(s)
    const html=diversionBrief(s)
    assert.deepEqual(s,before)
    assert.match(html,new RegExp('File diversion · '+left+' s crew left'))
    assert.equal(html.includes('Filing leaves too little'),!left)
    assert.ok(html.includes('Current orders <b>'+idle+'% water'))
    assert.ok(html.includes('With Stores <b>'+stores+'% water'))
    if(seed===6)assert.match(html,/Water &lt;1%/)
    for(const working of [true,false]){
      const copy=structuredClone(s)
      if(working)assert.ok(order(copy,'support',2))
      for(let i=0;i<60;i++)step(copy)
      assert.equal(waterReadout(copy.battle.own).percent,working?stores:idle)
    }
  }
})
test('assigned time is distinct from free time, pausing before a tick preserves filing',()=>{
  const s=incident(),before=reviewFrame(s)
  assert.ok(order(s,'support',2))
  assert.match(diversionBrief(s),/30 s committed to Stores/)
  assert.match(diversionBrief(s),/One second of work rules out filing/)
  assert.ok(!canAssignStores(s))
  assert.ok(order(s,'support',-1))
  assert.ok(order(s,'fileDiversion'))
  const inputs=[[0,'kelda147',4,'auto'],[410,'support',2],[410,'support',-1],[410,'fileDiversion',null]]
  const raw=encodeBattle(s,inputs)
  assert.equal(decodeBattle(raw).state.battle.support.left,0)
  while(!s.result)step(s)
  const retry=retryAt(s,inputs,before)
  assert.equal(retry.state.battle.support.left,30)
  assert.equal(retry.state.battle.support.active,-1)
  assert.ok(order(retry.state,'support',2))
  step(retry.state)
  assert.ok(order(retry.state,'support',-1))
  assert.equal(order(retry.state,'fileDiversion'),false)
  assert.match(diversionBrief(retry.state),/Assign Stores · 29 s/)
})
test('blocked rooms, missing breach and short deadlines do not offer invalid Stores orders',()=>{
  const s=incident(16)
  assert.match(diversionBrief(s),/Room closed/)
  for(const copy of [s,{...s,battle:{...s.battle,lastOwn:-100,own:{...s.battle.own,rooms:[0,0,0],water:0}}}, {...incident(),deadline:411}]){
    assert.equal(canAssignStores(copy),false)
    assert.doesNotMatch(diversionBrief(copy),/data-act="briefStores"/)
  }
  assert.match(diversionBrief({...incident(),deadline:411}),/Next 1 s/)
})
