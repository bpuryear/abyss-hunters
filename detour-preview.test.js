import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {create,forecast,order,step} from './sim.js'
import {previewDetour,previewHeading,entryText} from './detour-preview.js'

const ocean=()=>startEncounter(1987,false,0,true,'ocean')

// Compare with the public order path, including its heading and speed changes.
function check(s,point){
  const before=structuredClone(s),copy=structuredClone(point)
  const committed=structuredClone(s)
  assert.equal(order(committed,'waypoint',copy),true)
  const result=previewDetour(s,point)
  assert.deepEqual(result.current,forecast(s))
  assert.deepEqual(result.proposed,forecast(committed))
  assert.equal(result.speed,committed.targetSpeed)
  assert.deepEqual(point,copy)
  assert.deepEqual(s,before)
  return result
}

test('W1 preview matches a real order and leaves the helm, log and journal state alone',()=>{
  const s=ocean()
  const first=check(s,[200,350])
  assert.equal(first.speed,16)
  assert.equal(first.proposed.arrival,948)
  assert.equal(entryText(s,first.proposed),'15:48')
  assert.ok(check(s,[200,0]).proposed.wideBy>60)
  order(s,'speed',22)
  assert.equal(check(s,[20000,-20000]).speed,22)
})

test('moving and cancelling an active W1 preserve the original closing leg until committed',()=>{
  const s=ocean()
  order(s,'waypoint',[200,350])
  for(let i=0;i<10;i++)step(s)
  assert.equal(s.battle.waypointClosing,true)
  const move=check(s,[2500,3500])
  assert.notEqual(move.current.waypointArrival,move.proposed.waypointArrival)
  assert.equal(entryText(s,move.current),'15:48')
  assert.ok(order(s,'waypoint',[2500,3500]))
  assert.deepEqual(forecast(s),move.proposed)
  order(s,'speed',9)
  const direct=check(s,null)
  assert.equal(direct.speed,9)
  assert.ok(direct.current.waypointArrival)
  assert.equal(direct.proposed.waypointArrival,undefined)
  assert.ok(order(s,'waypoint',null))
  assert.deepEqual(forecast(s),direct.proposed)
})

test('entry uses encounter clock and distinguishes the last possible tick from a missed deadline',()=>{
  const s=ocean()
  s.time=s.deadline-948
  assert.equal(entryText(s,check(s,[200,350]).proposed),'22:00')
  s.time++
  const late=check(s,[200,350]).proposed
  assert.equal(late.arrival,undefined)
  assert.equal(entryText(s,late),'No entry by 22:00')
  const coastal=startEncounter(1987,false,0,true,'offshore')
  assert.equal(entryText(coastal,check(coastal,[16000,15000]).proposed),'No entry by 05:30')
  coastal.time=19
  coastal.deadline=800
  assert.equal(entryText(coastal,check(coastal,[16000,15000]).proposed),'No entry by 06:19')
})

test('invalid previews do not erase a planned leg or alter other modes',()=>{
  const s=ocean()
  order(s,'waypoint',[200,350])
  const before=structuredClone(s)
  for(const point of [undefined,{},[],[1],[0,0,1],[1,NaN],['1',0],[1.5,0],[-20001,0],[0,20001]]){
    assert.equal(previewDetour(s,point),null)
  }
  assert.deepEqual(s,before)
  assert.equal(previewDetour(create(),[1,2]),null)
  s.result='loss'
  assert.equal(previewDetour(s,null),null)
})

test('entry via W1 must come after the turn even if already on station',()=>{
  const s=startEncounter(145,true,0,true,'crossing')
  s.x=s.goal.x
  s.y=s.goal.y
  const short=check(s,[s.x,s.y+700]).proposed
  assert.ok(short.arrival>short.waypointArrival)
  const far=check(s,[s.x,s.y-17000]).proposed
  assert.equal(far.arrival,undefined)
})

test('a manual heading preview leaves auto helm, W1 and the live log untouched',()=>{
  const s=ocean()
  order(s,'waypoint',[500,600])
  const before=structuredClone(s)
  const preview=previewHeading(s,-72.8)
  assert.deepEqual(s,before)
  assert.equal(preview.heading,287)
  order(s,'heading',preview.heading)
  assert.equal(s.battle.guided,false)
  assert.equal(s.battle.waypoint,undefined)
  assert.equal(s.targetSpeed,before.targetSpeed)
  assert.deepEqual(preview.proposed,forecast(s))
})

test('heading preview normalizes north, respects a stopped boat and rejects invalid drafts',()=>{
  const s=ocean()
  s.speed=s.targetSpeed=0
  const preview=previewHeading(s,359.8)
  assert.equal(preview.heading,0)
  assert.ok(preview.proposed.points.every(p=>p.x===s.x&&p.y===s.y))
  assert.equal(previewHeading(s,NaN),null)
  assert.equal(previewHeading({...s,result:'loss'},14),null)
  assert.equal(previewHeading(create(1987),14),null)
})
