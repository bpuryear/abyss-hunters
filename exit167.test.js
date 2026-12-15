import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {updateWatchLine} from './watch-line.js'
import {convoyImpact} from './convoy-impact.js'
import {holdClock} from './hold-clock.js'

for(const outer of [false,true]){
  const exit=outer?'West exit':'East exit'
  test(exit+' before the objective shows traffic and arrival without a finish time',()=>{
    const s=startEncounter(1987,outer,0,true,'ocean166-2','manual')
    Object.assign(s,{x:s.goal.x,y:s.goal.y,time:1100,speed:0,targetSpeed:0})
    const nodes={}
    const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
    updateWatchLine(s,get,get,true,{})
    const line=outer?nodes.alternateLane:nodes.mainLane
    assert.equal(line.firstElementChild.textContent,'◆ '+exit+' · Inside')
    assert.equal(line.lastElementChild.textContent,'Finish objective first')
    assert.equal(holdClock(s).lane,exit)
    assert.equal(convoyImpact(s),'West exit · No convoy inside.')
    const compare=()=>passageMarkup(s,comparePassages(s))
    const locked=compare()
    assert.match(locked,/Finish objective first/)
    assert.doesNotMatch(locked,/Possible finish|Hold locked|Hold ends|<b style="left:/)
    s.battle.secured=s.time
    const ready=compare()
    assert.doesNotMatch(ready,/Finish objective first/)
    if(!outer)assert.match(ready,/Possible finish 18:32/)
    const gate=s.battle.traffic.alternate
    Object.assign(s.battle.convoy.members[0],{x:gate.x,y:gate.y})
    assert.match(convoyImpact(s),/in West exit/)
  })
}

test('A flooding loss before arrival does not imply a speed problem',async()=>{
  const {step,order,forecast}=await import('./sim.js')
  const {respond}=await import('./combat-watch.js')
  const {startEncounter}=await import('./planner.js')
  const s=startEncounter(1987,false,0,true,'ocean166-2','manual')
  order(s,'divert')
  assert.equal(forecast(s).interruption,undefined)
  while(s.time<832&&!s.result){step(s);if(!s.result)respond(s)}
  const future=forecast(s)
  assert.equal(future.arrival,undefined)
  assert.equal(future.interruption,'Flooding risk')
})
