import test from 'node:test'
import assert from 'node:assert/strict'
import {ferryCredit,firstDuty} from './captain-review.js'

for(const [mission,responder,expected] of [
  ['free','Sable','You brought Morrow’s passengers home.'],
  ['ferry','Sable','Ferry request complete. You brought Morrow’s passengers home.'],
  ['free','Lark','Lark took Morrow’s passengers.'],
  ['ferry','Lark','Transfer missed. Lark took Morrow’s passengers.'],
  ['free','none','Morrow’s request remains open.'],
  ['ferry','none','Morrow’s request remains open.']
])test(mission+' with '+responder+' credits only the recorded transfer',()=>{
  assert.equal(firstDuty({mission,responder}),mission==='free'?'Free patrol · Transfer optional':'Ferry request accepted')
  assert.equal(ferryCredit({mission,responder}),expected)
})
