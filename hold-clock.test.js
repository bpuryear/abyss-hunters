import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture119} from './tools/fixture119.mjs'
import {holdClock} from './hold-clock.js'
import {damageSheet} from './damage-sheet.js'
import {order,step} from './sim.js'
import {updateWatchLine} from './watch-line.js'

test('Outer #41 excludes unofficial time inside the circle and separates repair from clearance',()=>{
  const {state:s}=fixture119()
  const before=structuredClone(s)
  assert.deepEqual(holdClock(s),{lane:'Outer',needed:210,left:170,margin:-40,status:'locked'})
  assert.match(damageSheet(s),/locked until assignment complete.*40s short.*Repair would end 20:10/)
  assert.deepEqual(s,before)
  order(s,'repair')
  for(let t=1;t<=60;t++)step(s)
  assert.equal(s.repairing,0)
  assert.equal(s.targetSpeed,0)
  assert.equal(s.battle.own.water,0)
  assert.equal(holdClock(s).margin,-100)
  while(!s.result)step(s)
  assert.equal(s.battle.plan.seconds,0)
  assert.equal(holdClock(s),undefined)
})

test('deadline tick counts, progress is credited only after unlock and the alert clears when switching',()=>{
  const {state:s}=fixture119()
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  const refresh=()=>updateWatchLine(s,get,get,true)
  refresh()
  assert.match(nodes.alternateLane.firstElementChild.textContent,/40s short/)
  s.battle.plan.seconds=40
  assert.equal(holdClock(s).margin,-40)
  s.battle.secured=s.time
  assert.equal(holdClock(s).margin,0)
  refresh()
  assert.equal(nodes.alternateLane.firstElementChild.id,'')
  s.battle.plan.seconds=0
  refresh()
  assert.equal(nodes.alternateLane.firstElementChild.id,'holdClock')
  assert.ok(order(s,'divert'))
  refresh()
  assert.equal(nodes.alternateLane.firstElementChild.id,'')
  assert.equal(holdClock(s).lane,'North')
  assert.equal(holdClock(s).needed,12)
})

test('controlled unlocked fixture credits repairs inside a clear passage each second',()=>{
  const {state:s}=fixture119()
  // Synthetic clearance isolates the rule. The recorded #41 run stays locked.
  s.battle.secured=s.time
  order(s,'repair')
  for(let t=1;t<=60;t++){
    step(s)
    assert.equal(s.repairing,60-t)
    assert.equal(s.battle.plan.seconds,t)
    assert.equal(holdClock(s).margin,-40)
  }
})
