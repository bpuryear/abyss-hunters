import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {openingOrders} from './theatre-ui.js'
import {comparePassages,passageMarkup} from './passage-review.js'

test('Regional exit names agree across both choices, orders and the comparison',()=>{
  for(const outer of [false,true]){
    const s=startEncounter(1987,outer,0,true,'ocean166-2','manual')
    const {main,alternate}=s.battle.traffic
    assert.ok(main.x>alternate.x)
    assert.equal(s.goal.name,outer?'West exit':'East exit')
    assert.equal(s.battle.plan.stops[0].name,s.goal.name)
    const text=openingOrders(s)+' '+s.log.join(' ')+' '+passageMarkup(s,comparePassages(s))
    assert.match(text,/East exit/)
    assert.match(text,/West exit/)
    assert.doesNotMatch(text,/North passage|Outer reach/i)
  }
})
