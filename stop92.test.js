import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {detourOptions,commitDetour} from './detour-preview.js'

const ocean=()=>startEncounter(1987,false,0,true,'ocean')

test('only bluewater accepts exactly the optional stop marker and validates before clearing W1',()=>{
  assert.equal(order(startEncounter(1987),'waypoint',[200,350,'stop']),false)
  const s=ocean(),point=[200,350,'stop']
  assert.ok(order(s,'waypoint',point))
  point[0]=0
  assert.deepEqual(s.battle.waypoint,{x:200,y:350,stop:true})
  const before=structuredClone(s)
  for(const bad of [[0,0,'STOP'],[0,0,true],[0,0,null],[0,0,'stop',1],['0',0,'stop'],[2.5,0,'stop'],[0,20001,'stop']]){
    assert.equal(order(s,'waypoint',bad),false)
    assert.deepEqual(s,before)
  }
  order(s,'waypoint',[200,350])
  assert.deepEqual(s.battle.waypoint,{x:200,y:350})
  const p=forecast(s)
  assert.ok(!('stoppedAt' in p))
  assert.ok(!('stopDistance' in p))
  for(let i=0;i<p.waypointArrival;i++)step(s)
  assert.ok(s.battle.guided)
  assert.equal(s.targetSpeed,16)
})

for(const [y,handOff,rest,gap,message] of [
  [350,45,77,71,'W1 reached'],
  [0,33,65,156,'W1 passed wide']
]){
  test(message+' · stop order coasts on the actual heading and survives replay before and after braking',()=>{
    const s=ocean(),point=[200,y,'stop']
    const journal=[[0,'ocean',0],[0,'waypoint',point]]
    order(s,'waypoint',point)
    const before=structuredClone(s),p=forecast(s)
    assert.deepEqual(s,before)
    assert.equal(p.waypointArrival,handOff)
    assert.equal(p.stoppedAt,rest)
    assert.equal(p.stopDistance,gap)
    assert.equal(p.wideBy,y===0?76:undefined)
    const replay=()=>assert.deepEqual(decodeBattle(encodeBattle(s,journal)).state,s)
    for(let t=1;t<handOff;t++)step(s)
    replay()
    assert.equal(forecast(s).stoppedAt,rest-s.time)
    step(s)
    assert.ok(s.log.some(line=>line.startsWith(message+' · braking')))
    assert.equal(s.battle.waypoint,undefined)
    assert.equal(s.battle.waypointClosing,undefined)
    assert.equal(s.battle.guided,false)
    assert.equal(s.targetHeading,s.heading)
    assert.equal(s.targetSpeed,0)
    assert.equal(s.speed,16)
    replay()
    const heading=s.heading
    for(let t=handOff+1;t<=rest;t++){
      step(s)
      assert.equal(s.heading,heading)
      assert.equal(s.speed,(rest-t)*.5)
    }
    assert.equal(Math.round(Math.hypot(s.x-200,s.y-y)),gap)
    replay()
    const {x,y:north}=s
    step(s)
    assert.deepEqual([s.x,s.y],[x,north])
  })
}

test('at the inclusive radius brake immediately, and never forecast rest beyond the deadline',()=>{
  const s=ocean()
  order(s,'waypoint',[60,0,'stop'])
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.battle.guided,false)
  assert.equal(s.targetHeading,s.heading)
  assert.equal(s.targetSpeed,0)
  assert.equal(s.speed,9)
  step(s)
  assert.equal(s.speed,8.5)
  const late=ocean()
  order(late,'waypoint',[200,350,'stop'])
  late.deadline=76
  const p=forecast(late)
  assert.equal(p.waypointArrival,45)
  assert.ok(!('stoppedAt' in p))
  assert.ok(!('stopDistance' in p))
  late.deadline++
  assert.equal(forecast(late).stoppedAt,77)
})

test('the selected approach speed changes which side of W1 the boat stops on',()=>{
  const s=ocean(),point=[200,350,'stop']
  const before=structuredClone(s)
  const options=detourOptions(s,point)
  assert.deepEqual(s,before)
  for(const [speed,at,metres,side] of [[9,93,17,'SW'],[16,77,71,'NE'],[28,92,331,'NE']]){
    const run=ocean(),choice=options.find(o=>o.speed===speed)
    const {proposed}=choice
    assert.deepEqual([proposed.stoppedAt,proposed.stopDistance,proposed.stopSide],[at,metres,side])
    assert.ok(commitDetour(run,point,choice))
    for(let i=0;i<at;i++)step(run)
    assert.equal(run.speed,0)
    assert.equal(Math.round(Math.hypot(run.x-200,run.y-350)),metres)
    assert.equal(run.x>200&&run.y>350,side==='NE')
  }
})

test('cancelling, moving and steering away leave no stale brake order',()=>{
  const s=ocean(),point=[200,350,'stop']
  order(s,'waypoint',point)
  const before=structuredClone(s)
  const [through]=detourOptions(s,[300,450])
  assert.deepEqual(s,before)
  assert.equal(through.proposed.stoppedAt,undefined)
  order(s,'waypoint',null)
  assert.equal(s.battle.waypoint,undefined)
  order(s,'waypoint',point)
  order(s,'heading',15)
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.battle.guided,false)
  for(let i=0;i<90;i++)step(s)
  assert.equal(s.targetSpeed,16)
})
