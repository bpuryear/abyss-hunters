import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'

function start(mode){
  const s=startEncounter(7,false,0,true,mode,'auto')
  while(s.time<180)step(s)
  return s
}

test('arrival watch replays across delivery and retry restores the pre-order decision',()=>{
  const s=start('kelda155')
  const before=reviewFrame(s)
  const commands=[[0,'kelda155',0,'auto'],[180,'arrivalWatch',null]]
  assert.equal(s.battle.cargo.revisions,true)
  assert.ok(order(s,'arrivalWatch'))
  const after=encodeBattle(s,commands)
  assert.equal(JSON.parse(after)[0],19)
  assert.deepEqual(decodeBattle(after).state,s)
  while(!s.result&&s.time<575)step(s)
  assert.equal(s.battle.cargo.state,'Delivered')
  assert.equal(s.battle.secured,575)
  assert.deepEqual(decodeBattle(encodeBattle(s,commands)).state,s)
  while(!s.result&&s.time<=s.deadline)step(s)
  const retry=retryAt(s,commands,before)
  assert.deepEqual(retry.state,start('kelda155'))
  assert.deepEqual(retry.inputs,commands.slice(0,1))
})

test('old journals stay on version 18 and rejected arrival orders cannot replay',()=>{
  const old=start('kelda151')
  const original=[0,'kelda151',0,'auto'],revised=[0,'kelda155',0,'auto']
  const raw=encodeBattle(old,[original])
  assert.equal(JSON.parse(raw)[0],18)
  assert.deepEqual(decodeBattle(raw).state,old)
  assert.equal(old.battle.cargo.revisions,undefined)
  const orderRow=[180,'arrivalWatch',null]
  // Recompute checksums so the input validator has to reject each journal.
  for(const [version,inputs] of [
    [18,[original,orderRow]],[19,[original]],[19,[revised,[179,'arrivalWatch',null]]],
    [19,[revised,[180,'arrivalWatch',0]]],[19,[revised,orderRow,orderRow]]
  ]){
    const data=[version,7,180,inputs]
    let check=2166136261
    for(const c of JSON.stringify(data))check=Math.imul(check^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...data,check>>>0])),null)
  }
})
