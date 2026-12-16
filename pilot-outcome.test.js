import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {pilotOutcome} from './convoy-impact.js'

function patrol(seed){
  const s=startEncounter(seed,false,0,true,'ocean207-2','manual')
  order(s,'speed',0)
  return s
}

function advance(s,time){
  while(s.time<time&&!s.result)step(s)
  assert.equal(s.time,time)
  const before=structuredClone(s)
  const outcome=pilotOutcome(s.battle)
  assert.deepEqual(s,before)
  return outcome
}

const waits=b=>[b.traffic.main.hold,b.traffic.alternate.hold]

test('an ordinary late solo arrival swaps waits only when Fjord arrives',()=>{
  const s=patrol(1),b=s.battle
  assert.equal(advance(s,661),'')
  assert.ok(b.convoy.splitAt&&!b.convoy.arrivedAt)
  assert.deepEqual(waits(b),[12,210])
  assert.equal(advance(s,667),'')
  assert.equal(advance(s,668),'11:08 · Fjord arrived alone. Exit waits swapped.')
  assert.equal(b.transfer.time,668)
  assert.deepEqual(waits(b),[210,12])
})

test('watch reports the missed deadline on the first overdue second',()=>{
  const s=patrol(63),b=s.battle
  assert.ok(b.duty)
  const initial=waits(b)
  assert.equal(advance(s,660),'')
  assert.equal(advance(s,661),'11:01 · Fjord missed the deadline. Exit waits unchanged.')
  assert.equal(b.missedPilot.time,661)
  assert.deepEqual(waits(b),initial)
})

test('waiting for Bergen only resolves the pilot outcome on arrival',()=>{
  const s=patrol(5),b=s.battle
  const initial=waits(b)
  assert.equal(advance(s,663),'')
  assert.ok(b.convoy.waitAt&&!b.convoy.arrivedAt)
  assert.equal(advance(s,664),'11:04 · Fjord stayed with Bergen. Exit waits unchanged.')
  assert.equal(b.convoy.arrivedAt,664)
  assert.deepEqual(waits(b),initial)
})

for(const [seed,time] of [[1,668],[5,664]]){
  test('booking overrides the arrival outcome for seed '+seed,()=>{
    const s=patrol(seed),b=s.battle
    if(seed===5)assert.equal(order(s,'selectExit'),true)
    assert.equal(order(s,'bookExit'),true)
    const booked=seed===5?[210,90]:[90,210]
    assert.deepEqual(waits(b),booked)
    assert.equal(advance(s,time),'')
    assert.equal(b.convoy.arrivedAt,time)
    assert.equal(b.transfer,undefined)
    assert.deepEqual(waits(b),booked)
  })
}

test('a wait already in progress protects both times even after the counter resets',()=>{
  const s=patrol(1),b=s.battle
  advance(s,667)
  b.plan.seconds=3
  const receipt='11:08 · Fjord arrived alone. Exit waits unchanged.'
  assert.equal(advance(s,668),receipt)
  assert.deepEqual(waits(b),[12,210])
  b.plan.seconds=0
  assert.equal(advance(s,669),receipt)
})
