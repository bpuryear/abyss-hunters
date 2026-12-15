import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {sailing,advanceFerry} from './ferry.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function start(seed,version='kelda151'){
  return startEncounter(seed,false,0,true,version,'auto')
}
function until(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
  return s.battle.cargo
}
test('East Quay accepts a last-second berth and releases it exactly on time',()=>{
  const ferry=sailing(0),other=sailing(0),busy={members:[{job:'Engine trouble'}]},clear={members:[]}
  assert.equal(advanceFerry(ferry,busy,ferry.due-1),undefined)
  assert.match(advanceFerry(ferry,busy,ferry.due),/waiting/)
  assert.equal(advanceFerry(ferry,busy,ferry.latest-1),undefined)
  assert.match(advanceFerry(ferry,clear,ferry.latest),/East Quay until/)
  assert.equal(advanceFerry(ferry,busy,ferry.latest+ferry.duration-1),undefined)
  assert.match(advanceFerry(ferry,clear,ferry.latest+ferry.duration),/cleared/)
  advanceFerry(other,busy,other.due)
  assert.match(advanceFerry(other,busy,other.latest),/West Pier/)
  assert.equal(advanceFerry(other,clear,other.latest+1),undefined)
  assert.equal(other.state,'Rerouted')
})
test('the same departure can deliver or divert, independent of assignment withdrawal',()=>{
  const old=start(13,'kelda147'),now=start(13),left=start(13)
  assert.ok(order(left,'withdraw'))
  assert.equal(until(old,660).state,'Delivered')
  const c=until(now,323)
  assert.equal(c.priority,'Aster')
  const then=reviewFrame(now)
  assert.equal(until(now,462).state,'Diverted')
  assert.deepEqual(until(left,462),c)
  assert.equal(then.priority,'Aster')
  assert.equal(then.ferry,'Berthed')
  assert.equal(c.priority,undefined)
  assert.ok(order(now,'fileDiversion'))
  const commands=[[0,'kelda151',0,'auto'],[462,'fileDiversion',null]]
  const raw=encodeBattle(now,commands)
  assert.equal(JSON.parse(raw)[0],18)
  assert.deepEqual(decodeBattle(raw).state,now)
  until(now,660)
  assert.equal(c.at,462)
  assert.equal(c.ferry.state,'Cleared')
  while(!now.result)step(now)
  assert.deepEqual(retryAt(now,commands,then).state.battle.cargo,until(start(13),323))
})
test('queue can change priority without a false departure, and other sailings skip it',()=>{
  const s=start(15)
  assert.equal(until(s,383).priority,'Bergen')
  assert.equal(until(s,384).priority,'Aster')
  assert.equal(s.battle.cargo.at,384)
  assert.equal(s.battle.cargo.state,'Waiting')
  const direct=start(7)
  assert.equal(until(direct,574).state,'Inbound')
  assert.equal(until(direct,575).state,'Delivered')
  const reroute=start(6)
  assert.equal(until(reroute,374).ferry.state,'Rerouted')
  assert.equal(reroute.battle.cargo.at,256)
})
