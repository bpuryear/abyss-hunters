import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeBattle} from './single-check.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const voyage=phase=>decodeBattle(readFileSync(new URL('./docs/evidence/core99/'+phase+'99.txt',import.meta.url),'utf8')).state
function advance(s,time){
  while(!s.result&&s.time<time){
    step(s)
    respond(s)
  }
}
test('385 · earlier finish can require later entry, and an estimate cannot promise a win',()=>{
  const s=voyage('before')
  const v=comparePassages(s)
  const html=passageMarkup(s,v)
  assert.match(html,/Finish if switched <b>1 min 8 s earlier/)
  assert.match(html,/Entry if switched <span>1 min 59 s later/)
  assert.equal(v.current.finish,1176)
  assert.equal(v.alternate.finish,1108)
  assert.ok(order(s,'divert'))
  advance(s,979)
  assert.equal(comparePassages(s).current.finish,1108)
  advance(s,980)
  assert.equal(comparePassages(s).current.finish,undefined)
  advance(s,s.deadline)
  assert.notEqual(s.result,'win')
  assert.equal(Math.ceil(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-s.goal.radius),27)
})
test('385 · do not rank uncertain, incomplete or unsurvivable hold times',()=>{
  const s=voyage('before')
  const v=comparePassages(s)
  const draw=()=>passageMarkup(s,v)
  v.lossAt=v.current.finish
  assert.doesNotMatch(draw(),/arrivalDelta/)
  delete v.lossAt
  v.current.schedule.unknown=true
  assert.doesNotMatch(draw(),/arrivalDelta/)
  v.current.schedule.unknown=false
  v.alternate.finish=v.current.finish
  assert.match(draw(),/Same time/)
  delete v.alternate.finish
  v.alternate.noWindow=true
  assert.doesNotMatch(draw(),/arrivalDelta/)
})
test('385 · crew estimate requires resuming speed after a full repair',()=>{
  const s=voyage('after')
  const v=comparePassages(s)
  const html=passageMarkup(s,v)
  assert.doesNotMatch(html,/arrivalDelta/)
  assert.match(html,/Drive max 5 kn/)
  assert.match(html,/reset 16 kn at 17:20/)
  const estimate=v.crew.find(c=>c.label==='Repair')
  assert.equal(estimate.finish,1168)
  order(s,'repair')
  advance(s,1040)
  assert.equal(s.targetSpeed,0)
  const stopped=structuredClone(s)
  advance(stopped,s.deadline)
  assert.notEqual(stopped.result,'win')
  order(s,'speed',16)
  advance(s,s.deadline)
  assert.equal(s.result,'win')
  assert.equal(s.time,estimate.finish)
})
