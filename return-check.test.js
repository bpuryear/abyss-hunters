import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {assignWatch,respond} from './combat-watch.js'
import {returnCheck} from './return-check.js'
import {canWithdraw} from './withdrawal.js'
for(const [seed,outer] of [[1,false],[3,true]])test('Withdrawal compares both holds before commitment · seed '+seed,()=>{
  const s=startEncounter(seed,outer,2,true,'kelda147','auto')
  assert.ok(assignWatch(s,'patch'))
  function until(t){while(!s.result&&s.time<t){step(s);respond(s)}}
  until(1110)
  assert.ok(canWithdraw(s))
  assert.doesNotMatch(returnCheck(s),/short/)
  until(1150)
  const before=structuredClone(s),check=returnCheck(s)
  assert.match(check,/170 s left/)
  assert.match(check,/210 s.*40 s short/)
  assert.match(check,/12 s.*158 s/)
  assert.ok(check.includes(s.goal.name+' · Current'))
  assert.deepEqual(s,before)
})
