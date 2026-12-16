import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {moveConvoy,convoyEvent} from './convoy.js'
import {shuttleNotice} from './shuttle-schedule.js'
import {civilianWindow} from './passage-window.js'

function launch(seed=7,region=2){
  const s=startEncounter(seed,false,0,true,'ocean207-'+region,'manual')
  s.battle.wake.automatic=true
  return s
}

test('one unmet consignment delays both departure and delivery, then clears',()=>{
  const g=launch().battle.convoy
  for(let t=1;t<=1378;t++)moveConvoy(g,t)
  assert.equal(g.cargoPending,true)
  assert.equal(shuttleNotice(g),'Southbound 29:15 · Original 28:00')
  const quiet=structuredClone(g)
  quiet.cargoPending=false
  const trips=[[],[]]
  for(let t=1379;t<=5401;t++){
    for(const [i,group] of [g,quiet].entries()){
      moveConvoy(group,t)
      if(convoyEvent(group,t))trips[i].push([t,convoyEvent(group,t)])
      const tug=group.members[2]
      if(tug.job==='At anchor')assert.equal(tug.speed,0)
    }
    assert.deepEqual(g.members.slice(0,2),quiet.members.slice(0,2))
  }
  assert.equal(g.cargoPending,false)
  assert.match(trips[0][0][1],/32:15 instead of 29:15/)
  assert.equal(trips[0][1][0]-trips[1][0][0],180)
  assert.equal(trips[0][2][0]-trips[1][1][0],180)
  assert.equal(trips[0].filter(([,msg])=>msg.includes('Cargo delivered')).length,1)
  assert.equal(trips[0].filter(([,msg])=>msg.includes('takes Bergen')).length,1)
  assert.equal(trips[1].some(([,msg])=>msg.includes('cargo')),false)
})

test('a clear berth produces a regular service without an extra collection',()=>{
  const g=launch(10).battle.convoy
  for(let t=1;t<=1559;t++)moveConvoy(g,t)
  assert.equal(g.berthHold,false)
  assert.equal(g.shuttle.due,g.shuttle.departure)
  moveConvoy(g,1560)
  assert.equal(g.members[2].job,'Southbound')
  assert.equal(shuttleNotice(g),'Southbound since 26:00')
})

test('tug runs the same itinerary without player, alongside idle and moving patrols',()=>{
  for(const region of [0,2]){
    const atRest=launch(7,region),moving=launch(7,region),alone=launch(7,region).battle.convoy
    order(atRest,'speed',0)
    order(moving,'speed',3)
    for(let t=1;t<=3400;t++){
      moveConvoy(alone,t)
      step(atRest)
      step(moving)
      if(t%100===0||alone.shuttle?.stamp===t){
        for(const s of [atRest,moving]){
          assert.equal(s.time,t)
          // Only the full sandbox maintains a last navigable coastFix.
          const {coastFix,...actual}=s.battle.convoy.members[2]
          const {coastFix:initial,...expected}=alone.members[2]
          assert.deepEqual(actual,expected)
          assert.deepEqual(s.battle.convoy.history.G3,alone.history.G3)
          assert.deepEqual(s.battle.convoy.shuttle,alone.shuttle)
        }
      }
    }
    assert.ok(Math.hypot(atRest.x-moving.x,atRest.y-moving.y)>1000)
    const snapshot=structuredClone(atRest.battle.convoy)
    const estimate=civilianWindow(atRest)
    assert.deepEqual(estimate.windows,[])
    assert.deepEqual(atRest.battle.convoy,snapshot)
  }
})

test('each ship reports braking until stopped and joins the terminal on the next tick',()=>{
  const group=launch().battle.convoy
  const stops=new Map()
  for(let time=1;time<=1600;time++){
    moveConvoy(group,time)
    for(const v of group.members){
      const call=group.terminal?.calls.find(c=>c.id===v.id)
      if(v.job==='Braking'){
        assert.ok(v.speed>0)
        assert.equal(call,undefined)
      }
      if(v.job!=='At anchor')continue
      assert.equal(v.speed,0)
      assert.equal(v.groundSpeed,0)
      if(!stops.has(v.id)){
        assert.equal(group.history[v.id].at(-2).job,'Braking')
        assert.equal(call,undefined)
        stops.set(v.id,time)
      }else assert.equal(call.at,stops.get(v.id)+1)
    }
  }
  assert.equal(stops.size,3)
})
