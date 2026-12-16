import {comparePassages,passageMarkup,portTerms} from './passage-review.js'
import {resumeBrief,replacementBrief} from './resume-brief.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

function launch(seed=7,region=2,mode='ocean199-'+region){
  const state=startEncounter(seed,false,0,true,mode,'manual')
  state.battle.wake.automatic=true
  return {state,inputs:[[0,mode,0,'manual']]}
}
function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,time)
  assert.ok(!s.result)
}
function resume({state,inputs}){
  const raw=encodeBattle(state,inputs)
  const restored=decodeBattle(raw)
  assert.deepEqual(restored.state,state)
  assert.deepEqual(restored.inputs,inputs)
  assert.equal(encodeBattle(restored.state,restored.inputs),raw)
  return restored
}
function helm(s){
  return [s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided,s.battle.selected]
}
function issue({state,inputs},key){
  const before=helm(state)
  assert.equal(order(state,key,null),true)
  record(inputs,state,key)
  assert.deepEqual(helm(state),before)
}
function rejectBooking(state,value=null){
  const before=structuredClone(state)
  assert.equal(order(state,'bookExit',value),false)
  assert.deepEqual(state,before)
}
function waits(s){
  const {traffic,plan}=s.battle
  assert.equal(s.goal.hold,(traffic.diverted?traffic.alternate:traffic.main).hold)
  assert.equal(plan.stops[0].hold,s.goal.hold)
  return [traffic.main.hold,traffic.alternate.hold]
}

for(const region of [0,1,2,3])test('region '+region+' keeps the booked exit across restarts and reselection',()=>{
  const trip=launch(7,region)
  const west=region%2===1
  if(west)issue(trip,'selectExit')
  advance(trip.state,160)
  const {state:s}=trip
  assert.deepEqual(waits(s),[210,12])
  const terms=west?[210,90]:[90,210]
  issue(trip,'bookExit')
  const booking={lane:west?'alternate':'main',time:160}
  assert.deepEqual(s.battle.exitBooking,booking)
  assert.equal(s.goal.hold,90)
  assert.deepEqual(waits(s),terms)
  assert.equal(s.logTimes[0],160)
  const notice=s.log[0]
  assert.match(notice,/90/)
  rejectBooking(s)
  const restored=resume(trip)
  issue(restored,'selectExit')
  assert.equal(restored.state.goal.hold,210)
  rejectBooking(restored.state)
  const switched=resume(restored)
  assert.deepEqual(switched.state.battle.exitBooking,booking)
  assert.deepEqual(waits(switched.state),terms)
  issue(switched,'selectExit')
  assert.equal(switched.state.goal.hold,90)
  assert.equal(switched.state.log.filter(line=>line===notice).length,1)
})

test('booking fixes the return waits without changing the civilian arrival or helm',()=>{
  const booked=launch(),control=launch()
  for(const trip of [booked,control])advance(trip.state,160)
  issue(booked,'bookExit')
  for(const trip of [booked,control]){
    advance(trip.state,558)
    assert.equal(trip.state.battle.convoy.arrivedAt,undefined)
  }
  const {state:s,inputs}=resume(booked)
  for(const boat of [s,control.state])advance(boat,559)
  assert.equal(s.battle.convoy.arrivedAt,559)
  assert.deepEqual(s.battle.convoy,control.state.battle.convoy)
  assert.deepEqual(helm(s),helm(control.state))
  assert.equal(control.state.battle.transfer.time,559)
  assert.deepEqual(waits(control.state),[12,210])
  assert.equal(s.battle.transfer,undefined)
  assert.deepEqual(waits(s),[90,210])
  resume({state:s,inputs})
})

test('booking closes five minutes before the appointment without ending the patrol',()=>{
  for(const seed of [7,28]){
    const trip=launch(seed)
    const until=trip.state.battle.convoy.pilotAt-300
    advance(trip.state,until-1)
    const timely=resume(trip)
    issue(timely,'bookExit')
    advance(trip.state,until)
    rejectBooking(trip.state)
    const late=resume(trip)
    advance(late.state,until+1)
    rejectBooking(late.state)
    assert.deepEqual(waits(late.state),[210,12])
  }
})

test('reservation rejects classic equal waits, earlier rules, active holds and malformed orders',()=>{
  rejectBooking(launch(1987).state)
  const old=launch(7,2,'ocean197-2')
  rejectBooking(resume(old).state)
  const trip=launch()
  rejectBooking(trip.state,'alternate')
  assert.throws(()=>encodeBattle(trip.state,[...trip.inputs,[0,'bookExit','alternate']]),/did not replay/)
  trip.state.battle.plan.seconds=1
  rejectBooking(trip.state)
})

test('booking during three jobs changes the port commitment, leaving the crews on schedule',()=>{
  const trip=launch(28)
  const {state:s,inputs}=trip
  advance(s,415)
  for(const [key,value] of [['support',0],['repair',null],['survey','Visual']]){
    order(s,key,value)
    record(inputs,s,key,value)
    if(key==='repair')respond(s)
  }
  assert.equal(s.repairing,60)
  assert.equal(s.battle.support.active,0)
  assert.equal(s.battle.observation.until,427)
  const {state:quiet}=resume(trip)
  issue(trip,'bookExit')
  const {state:booked}=resume(trip)
  for(const time of [427,460,475]){
    for(const boat of [booked,quiet])advance(boat,time)
    assert.deepEqual(booked.battle.reports166,quiet.battle.reports166)
    assert.deepEqual(booked.battle.support,quiet.battle.support)
    assert.deepEqual(booked.battle.own,quiet.battle.own)
    assert.equal(booked.repairing,quiet.repairing)
    assert.deepEqual(helm(booked),helm(quiet))
  }
  assert.deepEqual(waits(booked),[90,210])
  assert.deepEqual(waits(quiet),[210,12])
})

test('an early arrival ends the offer even before the posted deadline',()=>{
  const trip=launch(10)
  advance(trip.state,565)
  assert.equal(trip.state.battle.convoy.pilotAt-300,720)
  issue(resume(trip),'bookExit')
  advance(trip.state,566)
  assert.equal(trip.state.battle.convoy.arrivedAt,566)
  rejectBooking(trip.state)
})

test('booking removes both transfer forecasts while preserving the exit closure warning',()=>{
  const trip=launch()
  advance(trip.state,160)
  const s=trip.state
  const before=resumeBrief(s).window.split(' · ')[0]
  const preview=comparePassages(s)
  assert.ok(preview.current.revised&&preview.alternate.revised)
  assert.match(portTerms(s),/before 06:00 or Fjord/)
  issue(trip,'bookExit')
  const after=comparePassages(s)
  assert.ok(!after.current.revised&&!after.alternate.revised)
  const markup=passageMarkup(s,after)
  assert.match(markup,/East exit booked at 02:40/)
  assert.doesNotMatch(markup,/bookExit|After transfer|If Fjord/)
  assert.ok(resumeBrief(s).window.includes(before))
  issue(trip,'selectExit')
  assert.match(resumeBrief(s).status,/^West exit selected/)
  assert.match(resumeBrief(s).window,/East exit booked/)
  assert.match(replacementBrief(s).status,/West exit selected .*East exit booked/)
})

test('a quiet port leaves both unbooked waits unchanged at the group arrival',()=>{
  const booked=launch(28),quiet=launch(28)
  for(const trip of [booked,quiet])advance(trip.state,160)
  issue(booked,'bookExit')
  for(const trip of [booked,quiet]){
    advance(trip.state,779)
    assert.equal(trip.state.battle.convoy.arrivedAt,779)
    assert.equal(trip.state.battle.transfer,undefined)
  }
  assert.deepEqual(booked.state.battle.convoy,quiet.state.battle.convoy)
  assert.deepEqual(waits(booked.state),[90,210])
  assert.deepEqual(waits(quiet.state),[210,12])
})
