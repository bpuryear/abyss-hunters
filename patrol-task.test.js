import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle} from './single-check.js'
import {step} from './sim.js'
import {patrolTask} from './patrol-task.js'

test('patrol task keeps the local deadline, report and remaining patrol time distinct',()=>{
  const {state}=decodeBattle('[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[160,"bookExit",null],[1315,"survey","Visual"]],2423851953]')
  const view=patrolTask(state)
  assert.match(view.deadline,/Assignment 0:01/)
  assert.equal(view.next,'Report in 8 s')
  assert.match(view.orders,/Patrol 98:01 left/)
  step(state)
  const expired=patrolTask(state)
  assert.equal(expired.task,'Free patrol')
  assert.match(expired.exception,/Assignment expired · Patrol continues/)
  assert.equal(expired.next,'Report in 7 s')
})

test('a saved repair shows the selected booking, live restriction and earliest pending report',()=>{
  const {state}=decodeBattle('[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"],[415,"bookExit",null]],2231184264]')
  const before=JSON.stringify(state)
  const view=patrolTask(state)
  assert.equal(view.task,'Hunt Petrel')
  assert.match(view.deadline,/East booked · 90 s/)
  assert.equal(view.next,'Report in 12 s')
  assert.match(view.exception,/Leak contained · Drive limited · Repair 60 s/)
  assert.equal(JSON.stringify(state),before)
})
