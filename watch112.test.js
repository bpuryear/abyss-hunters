import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {recalled,dutyEvent} from './patrol-duty.js'
import {comparePassages} from './passage-review.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {transferPilot} from './return-pilot.js'

const open=(seed,outer=false)=>startEncounter(seed,outer,0,true,'ocean112','auto')
function run(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
}

test('Sealed dispatch stays unknown until 01:00 and both pilot assignments get both orders',()=>{
  const counts=[0,0,0,0]
  for(let seed=3;seed<=288;seed+=3){
    const s=open(seed)
    run(s,59)
    assert.equal(recalled(s),false)
    assert.equal(dutyEvent(s),'')
    step(s)
    counts[Number(recalled(s))+2*Number(s.goal.hold===12)]++
  }
  assert.deepEqual(counts,[24,24,27,21])
})

test('Watch 15 can finish on North after a timely transfer without changing course',()=>{
  const s=open(15)
  assert.equal(s.goal.hold,210)
  run(s,180)
  assert.equal(s.battle.secured,180)
  run(s,643)
  assert.equal(s.goal.hold,12)
  assert.equal(s.battle.transfer.time,643)
  run(s,1101)
  assert.equal(s.result,'win')
})

test('Watch 21 releases the pilot at the first late tick and replay preserves the decision',()=>{
  const s=open(21)
  run(s,60)
  order(s,'speed',0)
  run(s,180)
  order(s,'speed',16)
  run(s,660)
  assert.equal(comparePassages(s).current.revised.hold,210)
  step(s)
  assert.match(reviewFrame(s).convoy,/Fjord late/)
  assert.equal(comparePassages(s).current.revised,undefined)
  assert.equal(s.battle.missedPilot.time,661)
  const packet=encodeBattle(s,[[0,'ocean112',0,'auto'],[60,'speed',0],[180,'speed',16]])
  const restored=decodeBattle(packet)
  assert.deepEqual(restored.state,s)
  run(s,692)
  assert.equal(s.battle.convoy.arrivedAt,692)
  assert.equal(s.battle.transfer,undefined)
  assert.equal(s.goal.hold,12)
  assert.equal(reviewFrame(s).convoy,'')
})

test('Arrival on the appointment tick qualifies, a late solo ship cannot transfer twice',()=>{
  for(const time of [660,661]){
    const s=open(15)
    Object.assign(s.battle.convoy,{splitAt:210,arrivedAt:time})
    s.time=time
    assert.match(transferPilot(s),time===660?/Pilot moved/:/Pilot stays/)
    assert.equal(transferPilot(s),'')
  }
})
