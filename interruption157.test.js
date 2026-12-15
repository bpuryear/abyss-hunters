import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {reviewFrame} from './review.js'
import {pilotReservation} from './convoy-impact.js'
import {comparePassages} from './passage-review.js'

function advance(s,ticks){
  for(let i=0;i<ticks&&!s.result;i++){
    step(s)
    if(!s.result)respond(s)
  }
}

for(const outer of [false,true]){
  const booked=outer?'Outer reach':'North passage',other=outer?'North passage':'Outer reach'
  test('Aster interrupts after leaving '+booked+' · save and retry keep the pilot at the original gate',()=>{
    const s=startEncounter(16,outer,0,true,'kelda155','auto')
    const inputs=[[0,'kelda155',Number(outer),'auto']]
    const issue=key=>{
      assert.ok(order(s,key))
      record(inputs,s,key)
    }
    function check(state,switched){
      const {cargo,support,traffic,plan}=state.battle
      assert.equal(cargo.watchAt,210)
      assert.equal(cargo.reservedLane,outer?'alternate':'main')
      assert.equal(pilotReservation(state.battle),'Pilot fixed at '+booked)
      assert.equal(support.left,30)
      assert.equal(traffic.diverted,switched?!outer:outer)
      assert.equal(state.goal.name,switched?other:booked)
      const hold=switched?210:12
      assert.equal(state.goal.hold,hold)
      assert.equal(plan.stops[0].hold,hold)
      const routes=comparePassages(state)
      assert.equal(routes.current.required,hold)
      assert.equal(routes.alternate.required,switched?12:210)
    }
    advance(s,210)
    issue('bookWatch')
    advance(s,4)
    check(s,false)
    const before=reviewFrame(s)
    const prior=encodeBattle(s,inputs)
    issue('divert')
    check(s,true)
    const switched=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(switched.state,s)
    // Simulate four elapsed ticks per batch, against single ticks on the original.
    const due=s.battle.cargo.ferry.due
    assert.equal(due,318)
    for(let i=214;i<due;i+=4)advance(switched.state,4)
    advance(s,due-214)
    assert.deepEqual(switched.state,s)
    assert.equal(s.battle.cargo.ferry.state,'Holding')
    assert.match(s.battle.report,/Aster waiting/)
    const raw=encodeBattle(s,inputs)
    const restored=decodeBattle(raw)
    assert.deepEqual(restored.state,s)
    assert.equal(encodeBattle(restored.state,restored.inputs),raw)
    check(restored.state,true)
    const notice=restored.review.at(-1)
    assert.equal(notice.time,due)
    assert.equal(notice.ferry,'Holding')
    advance(restored.state,s.deadline)
    assert.ok(restored.state.result)
    for(const [frame,expected,moved] of [[before,prior,false],[notice,raw,true]]){
      const retry=retryAt(restored.state,restored.inputs,frame)
      check(retry.state,moved)
      assert.equal(encodeBattle(retry.state,retry.inputs),expected)
    }
  })
}
