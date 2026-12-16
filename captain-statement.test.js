import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'

function review(s){
  const before=structuredClone(s)
  const routes=comparePassages(s)
  const html=passageMarkup(s,routes)
  assert.deepEqual(s,before)
  return {...routes,html}
}

function announced(s){
  const {current,alternate,html}=review(s)
  assert.match(html,/06:45 UTC/)
  assert.doesNotMatch(html,/1440:00|ceasefire/i)
  for(const route of [current,alternate]){
    assert.equal(route.projection.points.at(-1)?.t??0,2699-s.time)
  }
  return {current,html}
}

for(const exit of ['East','West'])test(exit+' hold must finish before the statement',()=>{
  const start=startCareerPatrol('explore',false,7,false,exit==='East')
  order(start,'speed',0)
  while(start.time<2400&&!start.result)step(start)
  assert.equal(start.goal.name,exit+' exit')
  announced(start)
  for(const end of [2699,2700]){
    const s=structuredClone(start)
    while(s.time<end-s.goal.hold&&!s.result)step(s)
    // Place the stopped boat at the centre and let the simulation count every tick.
    Object.assign(s,{x:s.goal.x,y:s.goal.y})
    const {current}=announced(s)
    assert.equal(current.finish,end===2699?2699:undefined)
    assert.equal(current.noWindow,end===2700)
    while(s.time<end-1&&!s.result)step(s)
    assert.equal(s.battle.plan.seconds,s.goal.hold-1)
    const last=announced(s)
    assert.equal(last.current.finish,current.finish)
    if(end===2700){
      assert.match(last.html,/No full hold before the statement/)
      assert.doesNotMatch(last.html,/s left if you stay/)
    }else assert.match(last.html,/Hold ends 44:59/)
    step(s)
    assert.equal(s.time,end)
    assert.equal(s.result,end===2699?'win':'ceasefire')
  }
})

test('Other patrol clocks keep their existing limits',()=>{
  const second=startCareerPatrol('explore')
  second.time=2399
  assert.match(review(second).html,/Elapsed 39:59 · Current conditions/)
  second.time=2400
  second.battle.career.legacy=true
  assert.match(review(second).html,/Limit 1440:00/)
  const first=startCareerPatrol('free')
  first.time=86400+2400
  first.deadline=172800
  assert.match(review(first).html,/Limit 2880:00/)
  const single=startEncounter(7,false,0,true,'ocean207-2','manual')
  single.time=2400
  assert.match(review(single).html,/Limit 120:00/)
})
