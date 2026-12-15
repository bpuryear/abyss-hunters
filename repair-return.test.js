import assert from 'node:assert/strict'
import test from 'node:test'
import {stormDrill,holdDrill} from './single-check.js'
import {repairReturns} from './repair-return.js'
import {step,order} from './sim.js'

test('Gale shows both terms before any known arrival, without changing the boat',()=>{
  const s=stormDrill().state
  const initial=structuredClone(s)
  const p=repairReturns(s)
  assert.deepEqual(s,initial)
  assert.equal(p.hold,12)
  assert.equal(p.limit.max,14)
  assert.equal(p.repaired,71)
  assert.equal(p.keep,'No finish')
  assert.equal(p.stop,'No finish')
  assert.equal(p.resume,'21:33')
  assert.equal(p.change.hold,210)
  assert.equal(p.change.resume,'No finish')
  assert.ok(order(s,'repairResume'))
  for(let i=0;i<30;i++)step(s)
  const q=repairReturns(s)
  assert.equal(q.keep,null)
  assert.equal(q.stop,'No finish')
  assert.equal(q.resume,'21:33')
  assert.equal(q.duration,30)
})

test('the same restart reverses outcome across the edge of the circle',()=>{
  const s=holdDrill().state
  const p=repairReturns(s)
  assert.equal(p.stop,'No finish')
  assert.equal(p.resume,'20:16')
  step(s)
  const q=repairReturns(s)
  assert.equal(q.stop,'20:02')
  assert.equal(q.resume,'No finish')
  while(s.time<997)step(s)
  assert.equal(repairReturns(s).change,null)
})
