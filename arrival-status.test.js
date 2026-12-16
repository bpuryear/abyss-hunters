import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,moveProjection,projectedBoat} from './sim.js'
import {arrivalStatus,exitDistance} from './arrival-status.js'
import {clock} from './operations.js'

function opening(region=2){
  return startEncounter(1987,false,0,true,'ocean172-'+region,'manual')
}

test('Range counts down to the same exit boundary as the forecast in every region',()=>{
  for(let region=0;region<4;region++){
    const s=opening(region)
    const remaining=boat=>Math.hypot(s.goal.x-boat.x,s.goal.y-boat.y)-s.goal.radius
    assert.equal(arrivalStatus(s,forecast(s),false,false),'Won’t reach exit')
    order(s,'guide')
    const projection=forecast(s)
    assert.ok(projection.arrival>1)
    assert.equal(arrivalStatus(s,projection,false,false),'ETA '+clock(projection.arrival))
    const boat=projectedBoat(s)
    for(let t=1;t<projection.arrival;t++)moveProjection(boat)
    assert.match(exitDistance(remaining(boat)),/^[1-9]\d*\s+m$/)
    moveProjection(boat)
    assert.equal(exitDistance(remaining(boat)),'Inside')
  }
  assert.equal(exitDistance(0.01),'1 m')
  assert.equal(exitDistance(1030),'1.03 km')
})

test('A boat held against shore cannot drift while stopped',()=>{
  const s=opening()
  s.speed=s.targetSpeed=0
  assert.equal(arrivalStatus(s,{},false,false),'Drifting')
  s.battle.coastStop=true
  assert.equal(arrivalStatus(s,{},false,false),'Shore stop')
})

test('Arrival readout retains warnings, waypoint stops and interrupted forecasts',()=>{
  const s=opening()
  assert.equal(arrivalStatus(s,{warning:{name:'Seabed'}},false,false),'Grounding risk')
  assert.equal(arrivalStatus(s,{interruption:'Flooding risk'},false,false),'Flooding risk')
  s.battle.waypoint={stop:true}
  assert.equal(arrivalStatus(s,{stoppedAt:12},false,false),'0 kn at 00:12')
  assert.equal(arrivalStatus(s,{},false,false),'No stop by deadline')
  assert.equal(arrivalStatus(s,{interruption:'Flooding risk'},false,false),'Flooding risk')
  assert.equal(arrivalStatus(s,{stoppedAt:12,interruption:'Flooding risk'},false,false),'0 kn at 00:12')
})

test('drift predicts entry by the battle clock and prioritizes earlier hazards',()=>{
  const s=opening()
  s.speed=s.targetSpeed=0
  s.time=91
  const p={arrival:48,warning:{name:'Seabed',t:49}}
  assert.equal(arrivalStatus(s,p,false,false),'Drift ETA 02:19')
  p.warning.t=48
  assert.equal(arrivalStatus(s,p,false,false),'Grounding risk')
  s.battle.pressure.grounded=true
  assert.equal(arrivalStatus(s,{},true,false),'Grounded')
})

test('a waypoint with no current still forecasts rest',()=>{
  const s=opening()
  delete s.battle.current
  s.battle.waypoint={stop:true}
  assert.equal(arrivalStatus(s,{stoppedAt:12},false,false),'At rest 00:12')
})
