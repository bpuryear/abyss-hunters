import {test} from 'node:test'
import assert from 'node:assert/strict'
import {speedLimit} from './speed-limit.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

test('the most restrictive speed wins and removing it exposes the next cause',()=>{
  const s={battle:{patch:{remaining:1},own:{drive:1},drive:{cooldown:3}},hull:49,targetSpeed:2}
  const b=s.battle
  assert.deepEqual(speedLimit(s),{cause:'Patch',max:4})
  b.patch.remaining=0
  b.pumping=true
  assert.deepEqual(speedLimit(s),{cause:'Pump',max:4})
  b.pumping=false
  assert.deepEqual(speedLimit(s),{cause:'Drive',max:5})
  b.own.drive=0
  assert.deepEqual(speedLimit(s),{cause:'Cooling',max:8})
  b.drive.cooldown=0
  assert.deepEqual(speedLimit(s),{cause:'Hull',max:14})
  s.hull=50
  assert.deepEqual(speedLimit(s),{cause:'',max:28})
  assert.equal(s.targetSpeed,2)
})

test('low hull limits actual motion without losing a higher order or forcing a lower one up',()=>{
  const s=startEncounter(6,true,0,true,'crossing')
  s.hull=49
  order(s,'speed',28)
  for(let i=0;i<10;i++)step(s)
  assert.equal(s.speed,14)
  assert.equal(s.targetSpeed,28)
  order(s,'speed',12)
  for(let i=0;i<4;i++)step(s)
  assert.equal(s.speed,12)
})

test('crossing 6 drive restriction ends with repair and a fresh speed order',()=>{
  const s=startEncounter(6,true,0,true,'crossing')
  for(let i=0;i<412;i++)step(s)
  assert.equal(s.speed,5)
  assert.equal(s.targetSpeed,16)
  assert.equal(speedLimit(s).cause,'Drive')
  order(s,'repair')
  for(let i=0;i<60;i++)step(s)
  assert.equal(speedLimit(s).cause,'')
  assert.equal(s.targetSpeed,0)
  order(s,'speed',16)
  for(let i=0;i<32;i++)step(s)
  assert.equal(s.speed,16)
})
