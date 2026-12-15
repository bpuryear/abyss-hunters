import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {convoyImpact} from './convoy-impact.js'

for(const outer of [false,true]){
  const gate=outer?'Outer reach':'North passage'
  test('Outer blockage preserves the pilot booked at '+gate,()=>{
    const s=startEncounter(1,outer,2,true,'kelda155','auto')
    while(!s.result&&s.time<180)step(s)
    assert.ok(order(s,'bookWatch'))
    if(!outer)assert.ok(order(s,'divert'))
    const {traffic,convoy}=s.battle
    assert.ok(traffic.diverted)
    const terms='Pilot fixed at '+gate+'.\n'+(outer?'North 210 s · Outer 12 s':'North 12 s · Outer 210 s')
    assert.equal(convoyImpact(s),terms)
    const {x,y,radius}=traffic.alternate
    const bergen=convoy.members[1]
    Object.assign(bergen,{x,y})
    assert.equal(convoyImpact(s),'Bergen in Outer · Hold blocked.\n'+terms)
    bergen.x=x+radius+1
    assert.equal(convoyImpact(s),terms)
  })
}
