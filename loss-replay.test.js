import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame,outcomeLine} from './review.js'

// Actual checkpoints saved one second before the loss. Neither the amount of
// water nor the remaining hull is present in the journal.
function lastTick(raw){
  const {state,review}=decodeBattle(raw)
  const before=review.at(-1)
  assert.equal(before.hull,state.hull)
  assert.ok(before.hull>0)
  step(state)
  respond(state)
  const final=reviewFrame(state)
  review.push(final)
  assert.equal(state.result,'loss')
  assert.equal(final.time,before.time+1)
  assert.equal(final.hull,0)
  const reasons=[state.reason,outcomeLine(state,review)]
  for(const text of reasons)assert.doesNotMatch(text,/\b(descend|ascend|order|rise|turn|set|repair)\b/i)
  return {before,final,reasons}
}

test('a storm warning cannot replace the terminal flooding event in the log or review',()=>{
  const {before,final,reasons}=lastTick('[103,1987,685,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[636,"depth",0]],2958672067]')
  assert.ok(before.hull>82)
  assert.equal(before.water,99)
  assert.equal(final.water,100)
  for(const text of reasons){
    assert.match(text,/flood/i)
    assert.doesNotMatch(text,/Storm damage/)
  }
})

test('storm damage alone explains a dry hull loss',()=>{
  const {before,final,reasons}=lastTick('[103,2,422,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],2815630171]')
  assert.equal(before.hull,.25)
  assert.equal(final.water,0)
  for(const text of reasons)assert.match(text,/Storm damage/)
})

test('if the hull fails as the last compartment fills, both causes survive review',()=>{
  const {before,final,reasons}=lastTick('[103,1987,685,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[305,"depth",0]],1855835172]')
  assert.ok(before.hull<=.25)
  assert.equal(before.water,99)
  assert.equal(final.water,100)
  for(const text of reasons){
    assert.match(text,/Storm damage/)
    assert.match(text,/flood/i)
  }
})

test('a grounding that breaks the hull is distinct from a flooded boat',()=>{
  const {before,final,reasons}=lastTick('[103,1987,235,[[0,"ocean207-2",0,"manual"],[0,"depth",220]],3559236183]')
  assert.ok(before.hull<1)
  assert.equal(final.water,70)
  for(const text of reasons)assert.match(text,/ground|seabed|scrap|bottom/i)
})

test('a grounding that consumes the remaining hull still reports simultaneous storm damage',()=>{
  const {state:s}=decodeBattle('[103,2,422,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],2815630171]')
  // Put a shallow bank under the boat for the final storm tick.
  delete s.battle.relief164
  s.depth=s.targetDepth=12
  s.hazards=[{x:s.x,y:s.y,radius:200,limit:5}]
  step(s)
  assert.equal(s.depth,5)
  assert.equal(s.result,'loss')
  assert.match(s.reason,/Grounding and storm damage/)
})

test('an incident on the last flooding tick retains the interrupted repair time',()=>{
  const frames=[{time:41,water:99},{time:42,incident:'Trim breach',water:100,repair:17}]
  const line=outcomeLine({battle:{},hull:0,result:'loss'},frames)
  assert.match(line,/Trim breach/)
  assert.match(line,/99%/)
  assert.match(line,/Repairs had 17 s left/)
})
