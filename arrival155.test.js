import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function until(s,time){
  while(s.time<time&&!s.result)step(s)
  assert.equal(s.time,time)
  return s
}
function start(seed,time,crew=2,version='kelda155'){
  return until(startEncounter(seed,false,crew,true,version,'auto'),time)
}
function refused(s,key='arrivalWatch'){
  const before=structuredClone(s)
  assert.equal(order(s,key),false)
  assert.deepEqual(s,before)
}

test('arrival watch opens at 03:00 and closes at 06:00, including resumed sailings',()=>{
  const s=start(7,179)
  assert.equal(s.battle.cargo.revisions,true)
  refused(s)
  step(s)
  assert.ok(order(s,'arrivalWatch'))
  assert.equal(s.battle.cargo.watchAt,180)
  assert.equal(s.battle.support.left,0)
  const last=start(1,359,1)
  assert.equal(last.battle.cargo.state,'Resumed')
  refused(until(structuredClone(last),360))
  assert.ok(order(last,'arrivalWatch'))
  assert.equal(last.battle.support.left,60)
  refused(last)
})

test('arrival watch needs idle support and the full 30 seconds',()=>{
  const s=start(15,330)
  assert.ok(order(s,'support',2))
  refused(s)
  step(s)
  assert.ok(order(s,'support',-1))
  assert.equal(s.battle.support.left,29)
  refused(s)
})

test('only a committed watch secures the mission when Kelda arrives',()=>{
  const original=start(8,330),watch=structuredClone(original)
  assert.ok(order(watch,'arrivalWatch'))
  until(watch,574)
  assert.equal(watch.battle.secured,undefined)
  step(watch)
  until(original,575)
  for(const s of [original,watch]){
    assert.equal(s.battle.cargo.state,'Delivered')
    assert.equal(s.battle.cargo.at,575)
    refused(s,'fileDiversion')
  }
  assert.equal(original.battle.secured,undefined)
  assert.equal(watch.battle.secured,575)
  assert.equal(watch.battle.support.left,0)
  refused(watch,'withdraw')
  assert.equal(watch.result,null)
  while(!watch.result&&watch.time<watch.deadline)step(watch)
  assert.equal(watch.result,'win')
  assert.ok(watch.time>watch.battle.secured)
})

test('a watch forfeits diversion credit even with enough crew left to file',()=>{
  const original=start(13,330,0),watch=structuredClone(original)
  assert.equal(watch.battle.cargo.state,'Waiting')
  assert.ok(order(watch,'arrivalWatch'))
  for(const s of [original,watch]){
    until(s,462)
    assert.equal(s.battle.cargo.state,'Diverted')
    assert.equal(s.battle.secured,undefined)
  }
  assert.equal(watch.battle.support.left,30)
  refused(watch,'fileDiversion')
  assert.ok(order(watch,'withdraw'))
  assert.ok(order(original,'fileDiversion'))
  assert.equal(original.battle.secured,462)
})

test('withdrawal cancels watch credit without refunding the crew, and legacy departures cannot accept',()=>{
  const s=start(7,330),left=structuredClone(s)
  assert.ok(order(left,'withdraw'))
  refused(left)
  assert.ok(order(s,'arrivalWatch'))
  assert.ok(order(s,'withdraw'))
  until(s,575)
  assert.equal(s.battle.cargo.state,'Delivered')
  assert.equal(s.battle.secured,undefined)
  assert.equal(s.battle.support.left,0)
  for(const version of ['kelda151','kelda147','kelda145','ocean112'])refused(start(7,330,2,version))
})
