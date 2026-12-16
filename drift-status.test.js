import test from 'node:test'
import assert from 'node:assert/strict'
import {arrivalStatus} from './arrival-status.js'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

function patrol(seed,mode){
  const s=startEncounter(seed,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']]
  function command(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function check(time,status,hazard,seconds){
    while(s.time<time){
      step(s)
      respond(s)
      assert.ok(!s.result)
    }
    assert.equal(s.speed,0)
    assert.equal(s.targetSpeed,0)
    const restored=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(restored.state,s)
    assert.deepEqual(restored.inputs,inputs)
    for(const boat of [s,restored.state]){
      const projection=forecast(boat)
      assert.equal(projection.warning?.name,hazard)
      assert.equal(projection.warning?.t,seconds)
      assert.equal(boat.battle.pressure.grounded,status==='Grounded')
      assert.equal(arrivalStatus(boat,projection,false,false),status)
    }
  }
  return {s,command,check}
}

test('drift shows upcoming seabed contact and the first actual scrape after reload',()=>{
  const {command,check}=patrol(1987,'ocean207-2')
  command('speed',0)
  command('depth',220)
  check(18,'Grounding risk','Seabed',46)
  check(64,'Grounded','Seabed',1)
  // A new order clears the projected hazard before the hull actually lifts.
  command('depth',38)
  check(64,'Grounded')
  check(65,'Drifting')
})

test('deep water still warns of hull stress with engines stopped',()=>{
  const {command,check}=patrol(1987,'ocean207-1')
  command('speed',0)
  command('depth',220)
  check(18,'Hull stress','Hull stress',110)
})

test('clear drift still shows motion over ground with engines stopped',()=>{
  const {s,command,check}=patrol(1987,'ocean207-2')
  command('speed',0)
  check(18,'Drifting')
  const {x,y}=s
  check(19,'Drifting')
  assert.ok(Math.hypot(s.x-x,s.y-y)>0)
})

test('a shore stop can still scrape the bottom after a depth order',()=>{
  const {s,command,check}=patrol(7,'ocean207-1')
  command('depth',0)
  command('heading',0)
  command('speed',22)
  check(1659,'Shore stop')
  assert.equal(s.battle.coastStop,true)
  command('depth',38)
  check(1660,'Grounded','Seabed',1)
  assert.equal(s.battle.coastStop,true)
})
