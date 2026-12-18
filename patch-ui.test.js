import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {updateCrew} from './patch-ui.js'
import {full} from './integrity.js'
import {switchRoute} from './traffic.js'

function incident(guided=true){
  const s=startEncounter(1987,false,0,true,'offshore')
  if(guided)order(s,'guide')
  for(let i=0;i<75;i++)step(s)
  const ui={}
  const get=id=>ui[id]??={}
  const refresh=()=>updateCrew(s,forecast(s),get,get)
  return {s,ui,refresh}
}

test('crew comparison labels both choices on the encounter clock without spending a kit',()=>{
  const {s,ui,refresh}=incident()
  const before=structuredClone(s)
  assert.equal(refresh().left,18)
  assert.deepEqual(s,before)
  assert.equal(ui.crewTask.textContent,'Sable · Helm · Decide in 18s')
  assert.equal(ui.crewETA.textContent,'Estimated arrival at East · Skip 03:19 / Patch 03:41')
  assert.equal(ui.crewCost.textContent,'Patch takes 30s · 4 kn limit · pumps off · restore normal turns. Skip or timeout keeps the kit.')
  assert.ok(order(s,'patch'))
  assert.equal(s.repairs,before.repairs-1)
  refresh()
  assert.equal(ui.crewETA.textContent,'Estimated arrival at East 03:41')
  assert.match(ui.crewCost.textContent,/ordered 16 kn/)
  assert.ok(ui.patch.hidden&&ui.declinePatch.hidden)
})

test('missing forecasts, identical entries and arrival inside the circle are explicit',()=>{
  const idle=incident(false)
  idle.refresh()
  assert.equal(idle.ui.crewETA.textContent,'Neither option has an estimated arrival at East')
  switchRoute(idle.s)
  idle.refresh()
  assert.equal(idle.ui.crewETA.textContent,'Neither option has an estimated arrival at West')
  const {s,ui,refresh}=incident()
  s.deadline=s.time+125
  refresh()
  assert.equal(ui.crewETA.textContent,'Estimated arrival at East · Skip 03:19 / Patch unknown')
  s.goal={...s.goal,radius:Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-1}
  refresh()
  assert.equal(ui.crewETA.textContent,'Estimated arrival at East 01:16 either way')
  s.goal={...s.goal,x:s.x,y:s.y}
  refresh()
  assert.equal(ui.crewETA.textContent,'Inside East exit circle')
})

test('unsafe patch is disabled and skipping preserves the kit',()=>{
  const {s,ui,refresh}=incident()
  s.battle.own.water=full-1
  assert.equal(refresh().unsafe,true)
  assert.ok(ui.patch.disabled)
  assert.equal(ui.declinePatch.hidden,false)
  assert.equal(order(s,'patch'),false)
  assert.equal(ui.crewETA.textContent,'Patch blocked · flood risk')
  const kits=s.repairs
  assert.ok(order(s,'declinePatch'))
  refresh()
  assert.ok(ui.crewCall.hidden)
  assert.equal(s.repairs,kits)
})

test('a patch that would finish after the deadline promises no restoration',()=>{
  const {s,ui,refresh}=incident()
  s.deadline=s.time+29
  refresh()
  assert.match(ui.crewCost.textContent,/past deadline/)
  assert.doesNotMatch(ui.crewCost.textContent,/restore/)
})

test('decision countdown stops at the encounter deadline',()=>{
  const {s,ui,refresh}=incident()
  s.deadline=s.time+3
  refresh()
  assert.equal(ui.crewTask.textContent,'Sable · Helm · Decide in 3s')
  assert.match(ui.crewCost.textContent,/past deadline/)
})

test('a patch-only estimate names the choice and leaves the current arrival unknown',()=>{
  const {s,ui}=incident()
  const get=id=>ui[id]??={}
  updateCrew(s,{arrival:null},get,get)
  assert.equal(ui.crewETA.textContent,'Estimated arrival at East · Skip unknown / Patch 03:41')
})

test('letting the decision expire spends no kit and leaves the deadline unchanged',()=>{
  const {s,ui,refresh}=incident()
  const {repairs,deadline}=s
  for(let left=18;left>0;left--){
    assert.equal(refresh().left,left)
    step(s)
  }
  assert.equal(refresh(),undefined)
  assert.ok(ui.crewCall.hidden)
  assert.equal(s.repairs,repairs)
  assert.equal(s.deadline,deadline)
  assert.equal(order(s,'patch'),false)
})

test('pausing holds the decision clock without changing the repair duration or offer',()=>{
  const {s,ui,refresh}=incident()
  const get=id=>ui[id]??={}
  const hold=()=>updateCrew(s,forecast(s),get,get,undefined,true)
  for(const blocked of [false,true]){
    if(blocked)s.battle.own.water=full-1
    const before=structuredClone(s)
    const offer=refresh()
    const task=ui.crewTask.textContent,cost=ui.crewCost.textContent
    assert.deepEqual(hold(),offer)
    assert.equal(ui.crewTask.textContent,task+' · Timer paused')
    assert.match(task,blocked?/Window closes in 18s$/:/Decide in 18s$/)
    assert.equal(ui.crewCost.textContent,cost)
    assert.match(cost,/30s/)
    assert.equal(ui.patch.disabled,blocked)
    assert.deepEqual(refresh(),offer)
    assert.equal(ui.crewTask.textContent,task)
    assert.deepEqual(s,before)
  }
})
