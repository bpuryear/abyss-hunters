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

test('regional orders show the selected exit and collapse to one task on return',async()=>{
  const {patrolOrders}=await import('./theatre-ui.js')
  const {order}=await import('./sim.js')
  for(const region of [0,1,2,3]){
    const s=startEncounter(1987,false,0,true,'ocean172-'+region,'manual')
    const before=patrolOrders(s)
    assert.match(before,/^Now · Hunt Petrel\nReturn · East exit · Hold 12 s$/)
    assert.ok(order(s,'selectExit'))
    assert.equal(patrolOrders(s),before.replace('East','West'))
    s.battle.secured=true
    const returning=patrolOrders(s)
    assert.match(returning,/^Now · West exit/)
    assert.doesNotMatch(returning,/Hunt Petrel|Return ·|East exit/)
    s.x=s.goal.x
    s.y=s.goal.y
    s.battle.plan.seconds=5
    assert.match(patrolOrders(s),/7 s remaining/)
  }
})
