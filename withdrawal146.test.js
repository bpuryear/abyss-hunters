import test from 'node:test'
import assert from 'node:assert/strict'
import {step,order} from './sim.js'
import {startEncounter} from './planner.js'
import {assignWatch,respond} from './combat-watch.js'
import {holdClock} from './hold-clock.js'
import {reviewFrame,reviewMarkup,returnState,outcomeLine} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {eventReadout} from './watch-line.js'
const open=(id,outer=false)=>startEncounter(id,outer,0,true,'kelda145','auto')
function advance(s,until=s.deadline){
  while(!s.result&&s.time<until){step(s);respond(s)}
}
test('withdrawal is explicit, reversible only by retry, and never grants assignment credit',()=>{
  for(const at of [0,480]){
    const s=open(8),inputs=[[0,'kelda145',0,'auto'],[at,'withdraw',null]]
    advance(s,at)
    const original=[s.targetHeading,s.targetSpeed,s.goal.hold,s.battle.guided]
    assert.equal(returnState(s),'Locked')
    assert.ok(order(s,'withdraw'))
    assert.deepEqual([s.targetHeading,s.targetSpeed,s.goal.hold,s.battle.guided],original)
    assert.equal(holdClock(s).status,'unlocked')
    assert.equal(eventReadout(s).title,'Withdrawal')
    assert.equal(order(s,'withdraw'),false)
    assert.throws(()=>encodeBattle(s,inputs.concat([inputs[1]])))
    assert.throws(()=>encodeBattle(s,[inputs[0],[at,'withdraw',1]]))
    const raw=encodeBattle(s,inputs)
    const restored=decodeBattle(raw)
    assert.equal(encodeBattle(restored.state,inputs),raw)
    const before=restored.review.at(-1)
    advance(s,at+1)
    const after=reviewFrame(s)
    advance(s)
    assert.equal(s.result,'loss')
    assert.equal(s.battle.returned,true)
    assert.equal(s.battle.secured,undefined)
    assert.equal(s.time,656)
    const frames=[before,after,reviewFrame(s)]
    assert.match(outcomeLine(s,frames),/Sable returned via North passage/)
    assert.match(reviewMarkup(s,frames),/Abandoned .*Clear · 10:56/s)
    assert.equal(retryAt(s,inputs,before).state.battle.withdrawnAt,undefined)
    assert.equal(retryAt(s,inputs,after).state.battle.withdrawnAt,at)
    assert.equal(order(s,'withdraw'),false)
  }
})
test('deadline, loss and safe Outer return have distinct records',()=>{
  for(const [id,outer,match] of [[2,false,/Return window closed/],[11,false,/Sable was lost/],[1,true,/Sable returned via Outer reach/]]){
    const s=open(id,outer)
    assert.ok(assignWatch(s,'patch'))
    assert.ok(order(s,'withdraw'))
    advance(s)
    assert.match(outcomeLine(s,[reviewFrame(s)]),match)
    assert.equal(!!s.battle.returned,outer)
    assert.equal(s.hull>0,id!==11)
  }
})
test('an existing v16 checkpoint stays identical and other assignments cannot withdraw',()=>{
  const raw='[16,8,480,[[0,"kelda145",0,"auto"]],1395867700]'
  const copy=decodeBattle(raw)
  assert.equal(encodeBattle(copy.state,copy.inputs),raw)
  for(const id of [8,15])assert.equal(order(startEncounter(id,false,0,true,'ocean112'),'withdraw'),false)
  copy.state.battle.secured=400
  assert.equal(order(copy.state,'withdraw'),false)
})
