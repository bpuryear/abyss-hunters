import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'

test('a historical Sealed watch can release Auto during a hold without proposing a new speed',()=>{
  const s=startEncounter(63,false,0,true,'ocean112','manual')
  for(let i=0;i<332;i++)step(s)
  assert.ok(s.battle.secured)
  s.x=s.goal.x
  s.y=s.goal.y
  s.speed=s.targetSpeed=0
  step(s)
  assert.equal(s.battle.plan.seconds,1)
  // A historical waypoint order enables Auto while still inside East.
  assert.ok(order(s,'waypoint',[1400,-500]))
  assert.ok(s.battle.guided)
  const comparison=comparePassages(s)
  const html=passageMarkup(s,comparison)
  assert.equal(comparison.alternate.entry,'No entry')
  const speed=s.targetSpeed
  assert.ok(order(s,'selectExit'))
  assert.equal(s.battle.guided,false)
  assert.equal(s.targetSpeed,speed)
  assert.match(html,/No entry by 22:00 if switched/)
  assert.match(html,/releases Auto helm/)
  assert.doesNotMatch(html,/proposed speed/)
})
