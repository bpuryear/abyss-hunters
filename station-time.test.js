import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {campaignStamp,patrolRemaining} from './captain-calendar.js'
import {damageSheet} from './damage-sheet.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {step} from './sim.js'

test('same patrol budget in damage and exit forecasts as the clock advances',()=>{
  const s=startCareerPatrol('raider')
  for(const [at,label] of [[0,'Return deadline · 24 h remaining'],[61,'Return deadline · 23 h 58 min 59 s remaining']]){
    while(s.time<at)step(s)
    const exits=passageMarkup(s,comparePassages(s))
    const damage=damageSheet(s)
    for(const html of [exits,damage]){
      assert.ok(html.includes(label))
      assert.doesNotMatch(html,/1440:00|86400s|86190s/)
    }
    assert.ok(exits.includes(campaignStamp(s)))
    assert.match(exits,/06:13:30–06:15:04 UTC/)
    assert.match(exits,/06:06 UTC/)
    assert.match(damage,/210 s needed/)
  }
})
test('the second departure resets the budget and shows the new UTC date',()=>{
  const s=startCareerPatrol('raider',true)
  assert.equal(campaignStamp(s),'19 June · 06:00:00 UTC')
  assert.equal(patrolRemaining(s),'Return deadline · 24 h remaining')
  s.time=s.deadline-1
  assert.equal(patrolRemaining(s),'Return deadline · 1 s remaining')
  s.time++
  assert.equal(patrolRemaining(s),'Return deadline · 0 min remaining')
})
