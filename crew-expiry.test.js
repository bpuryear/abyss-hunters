import test from 'node:test'
import assert from 'node:assert/strict'
import {crewDrill,encodeBattle,decodeBattle} from './single-check.js'
import {closingPatch,recentPatchExpiry,reviewFrame} from './review.js'
import {watchEntries} from './watch-history.js'
import {order,step} from './sim.js'

const notice='Drive patch window closed'

test('the crew decision appears at 03:15, clears at 03:21 and remains in Watch after replay',()=>{
  const {state:s,review,inputs}=crewDrill()
  while(s.time<201){
    const expiry=closingPatch(s)
    assert.equal(expiry,s.time===194?notice:undefined)
    step(s)
    review.push(reviewFrame(s,expiry))
    assert.equal(recentPatchExpiry(s,review),s.time>=195&&s.time<201?notice:undefined)
  }
  const raw=encodeBattle(s,inputs)
  assert.equal(raw,'[1,1,201,[[0,"plan",0],[179,"support",0]],2426255203]')
  const restored=decodeBattle(raw)
  assert.deepEqual(restored.review,review)
  assert.deepEqual(restored.state,s)
  for(const frames of [review,restored.review]){
    const earlier=watchEntries(s,194,frames)
    assert.deepEqual(earlier.times.filter((_,i)=>earlier.lines[i]===notice),[111])
    for(let i=0;i<2;i++){
      const {lines,times}=watchEntries(s,201,frames)
      assert.deepEqual(times.filter((_,i)=>lines[i]===notice),[195,111])
    }
  }
  assert.ok(!s.log.includes(notice))
  assert.equal(encodeBattle(s,inputs),raw)
})

for(const action of ['patch','declinePatch']){
  test(action+' on the final second prevents a spurious timeout in the replay',()=>{
    const {state:s,inputs}=crewDrill()
    while(s.time<194)step(s)
    assert.ok(order(s,action))
    inputs.push([194,action,null])
    assert.equal(closingPatch(s),undefined)
    step(s)
    const {review}=decodeBattle(encodeBattle(s,inputs))
    assert.equal(recentPatchExpiry(s,review),undefined)
    const {lines,times}=watchEntries(s,s.time,review)
    assert.deepEqual(times.filter((_,i)=>lines[i]===notice),[111])
  })
}

test('a new incident displaces a prior receipt, and an unavailable choice never expires',()=>{
  const {state:s}=crewDrill()
  while(s.time<194)step(s)
  s.repairs=0
  assert.equal(closingPatch(s),undefined)
  const frames=[]
  frames[195]={time:195,patchExpiry:notice}
  s.time=196
  s.battle.lastOwn=196
  assert.equal(recentPatchExpiry(s,frames),undefined)
})
