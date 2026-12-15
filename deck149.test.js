import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {assignWatch,respond,damageWatch,canAssignWatch} from './combat-watch.js'
import {damageSheet} from './damage-sheet.js'
import {decodeBattle,encodeBattle} from './single-check.js'
const raw='[17,218109765,402,[[0,"kelda147",4,"auto"],[402,"fileDiversion",null]],2103952292]'
function until(s,time){
  while(!s.result&&s.time<time){step(s);respond(s)}
}

test('one delegated response spends one kit and survives a journal restore',()=>{
  const {state:s,inputs}=decodeBattle(raw)
  const before=structuredClone(s)
  assert.match(damageSheet(s),/Next breach/)
  assert.deepEqual(s,before)
  assert.ok(assignWatch(s,'patch'))
  assert.match(damageWatch(s),/Patch queued once/)
  assert.equal(s.repairs,3)
  inputs.push([402,'watch','patch'])
  until(s,479)
  const replay=decodeBattle(encodeBattle(s,inputs)).state
  until(replay,480)
  assert.equal(replay.repairs,2)
  assert.equal(replay.battle.watchJob,'hold')
  assert.match(damageWatch(replay),/Next breach manual/)
  assert.equal(canAssignWatch(replay,'pump'),false)
  until(replay,510)
  assert.match(damageWatch(replay),/Patch used/)
  assert.equal(canAssignWatch(replay,'patch'),false)
  assert.ok(canAssignWatch(replay,'pump'))
  assert.ok(encodeBattle(replay,inputs))
  until(replay,replay.deadline)
  assert.equal(replay.result,'win')
  assert.equal(replay.time,1247)
  assert.equal(replay.repairs,2)
})
test('an immediate patch and a queued one are distinct at the breach',()=>{
  const {state:s}=decodeBattle(raw)
  until(s,480)
  assert.ok(assignWatch(s,'patch'))
  assert.match(damageWatch(s),/Future only/)
  assert.match(damageSheet(s),/data-detail="patch"/)
  assert.equal(s.repairs,3)
  assert.ok(order(s,'patch'))
  assert.equal(respond(s),'crewCancel')
  assert.equal(s.battle.watchJob,'hold')
  assert.equal(s.repairs,2)
})
test('standing order selector is absent on Sealed watches and manual cancels without spending',()=>{
  assert.equal(damageWatch(startEncounter(15,false,0,true,'ocean112','auto')),'')
  const {state:s}=decodeBattle(raw)
  assert.ok(assignWatch(s,'pump'))
  assert.match(damageWatch(s),/4 kn max until pumps stop/)
  assert.ok(assignWatch(s,'hold'))
  until(s,480)
  assert.ok(!s.battle.pumping)
  assert.equal(s.repairs,3)
  until(s,s.deadline)
  assert.equal(s.result,'loss')
  assert.equal(s.time,960)
})
