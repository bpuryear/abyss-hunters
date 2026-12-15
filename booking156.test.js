import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'

function advance(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
  return s
}
function open(seed=7,time=180,outer=false,version='kelda155'){
  return advance(startEncounter(seed,outer,0,true,version,'auto'),time)
}
function reject(s,key='bookWatch'){
  const before=structuredClone(s)
  assert.equal(order(s,key),false)
  assert.deepEqual(s,before)
}
function check(s,lane){
  const {traffic:t,cargo,plan}=s.battle
  assert.equal(cargo.reservedLane,lane)
  assert.equal(t.main.hold,lane==='main'?12:210)
  assert.equal(t.alternate.hold,lane==='alternate'?12:210)
  const expected=t.diverted?t.alternate.hold:t.main.hold
  assert.equal(s.goal.hold,expected)
  assert.equal(plan.stops[0].hold,expected)
}

test('booking opens at 03:00, closes at 04:00 and never stacks with an ordinary watch',()=>{
  const first=open(7,179)
  reject(first)
  step(first)
  const last=open(1,239,true),late=advance(structuredClone(last),240)
  reject(late)
  assert.ok(order(late,'arrivalWatch'))
  assert.equal(late.battle.cargo.reservedLane,undefined)
  for(const s of [first,last]){
    assert.equal(s.goal.hold,210)
    assert.ok(order(s,'bookWatch'))
    assert.equal(s.battle.cargo.watchAt,s.time)
    assert.equal(s.battle.support.left,30)
    check(s,s===first?'main':'alternate')
    reject(s)
    reject(s,'arrivalWatch')
  }
  const ordinary=open()
  assert.ok(order(ordinary,'arrivalWatch'))
  reject(ordinary)
})

test('booking requires idle crew, 30 available seconds and a current assignment',()=>{
  const s=open()
  s.battle.support.active=2
  reject(s)
  s.battle.support.active=-1
  s.battle.support.left=29
  reject(s)
  s.battle.support.left=30
  assert.ok(order(s,'bookWatch'))
  assert.equal(s.battle.support.left,0)
  const withdrawn=open()
  assert.ok(order(withdrawn,'withdraw'))
  reject(withdrawn)
  for(const version of ['kelda151','kelda147','kelda145','ocean112'])reject(open(7,180,false,version))
})

test('the pilot stays at the passage selected at booking, even after switching or withdrawing',()=>{
  const s=open()
  assert.ok(order(s,'divert'))
  assert.ok(order(s,'bookWatch'))
  check(s,'alternate')
  assert.ok(order(s,'divert'))
  check(s,'alternate')
  assert.equal(s.goal.hold,210)
  assert.ok(order(s,'withdraw'))
  check(s,'alternate')
  assert.equal(s.battle.support.left,30)
  assert.ok(order(s,'divert'))
  check(s,'alternate')
  assert.equal(s.goal.hold,12)
})

test('Fjord arrives at the same second but cannot move a reserved pilot',()=>{
  const ordinary=open(1),reserved=structuredClone(ordinary)
  assert.ok(order(ordinary,'arrivalWatch'))
  assert.ok(order(reserved,'bookWatch'))
  for(const s of [ordinary,reserved]){
    advance(s,610)
    assert.equal(s.goal.hold,12)
    step(s)
    assert.equal(s.battle.convoy.arrivedAt,611)
  }
  assert.equal(ordinary.battle.transfer.time,611)
  assert.equal(ordinary.goal.hold,210)
  check(reserved,'main')
})
