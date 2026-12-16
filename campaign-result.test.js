import test from 'node:test'
import assert from 'node:assert/strict'
import {newFront,advance,threat} from './front.js'
import {newTheatre,nextDay} from './breakwater.js'
import {sortie} from './sim.js'
import {campaignResult,patrolNotes} from './campaign-result.js'

test('North Line separates a patrol win from a campaign defeat elsewhere',()=>{
  const c={...newFront(),front:[-1,-1,-1,-1,-1],turn:12}
  const push=threat(c),i=(push+1)%5
  const s=sortie(c,i)
  s.result='win'
  const next=advance(c,i,{win:true,hull:100,ammo:6,repairs:2})
  assert.equal(next.result,'loss')
  const html=campaignResult(s,next,true)
  assert.match(html,/-1 → \+1/)
  assert.match(html,/-1 → -2/)
  assert.match(html,/-5 → -4/)
  assert.match(html,/Campaign<\/dt><dd>Lost/)
  assert.ok(html.includes(next.reason))
  assert.doesNotMatch(html,/Next turn/)
  const stale=campaignResult(s,next,null)
  assert.doesNotMatch(stale,/1 turn|Confirmed|Lost|Balance|push|ceasefire/)
  assert.match(stale,/Save conflict/)
})

test('a missed return uses the persisted assignment state, even if patrol observations differ',()=>{
  const c=newTheatre(),s=sortie(c,0)
  s.result='loss'
  s.contacts[0].loss=2
  const next=nextDay(c,s)
  assert.equal(next.fleet[0],1)
  const html=campaignResult(s,next,true)
  assert.match(html,/Still open/)
  assert.match(html,/0 of 3 complete/)
  assert.match(html,/Spare days<\/dt><dd>1/)
  assert.doesNotMatch(html,/Petrel · Lost/)
  assert.ok(patrolNotes(s,next,true).includes('Petrel · Lost'))
  const local=campaignResult(s,next,false)
  assert.match(local,/This session only/)
  assert.doesNotMatch(local,/Confirmed/)
  const stale=campaignResult(s,next,null)
  assert.doesNotMatch(stale,/1 day|Still open|Assignment incomplete|Next day/)
})
