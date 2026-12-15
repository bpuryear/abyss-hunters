import test from 'node:test'
import assert from 'node:assert/strict'
import {breadcrumbs} from './breadcrumbs.js'
import {startEncounter} from './planner.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {order,step} from './sim.js'

test('cinematic progress is bounded, past only and independent of draw frequency',()=>{
  const anchors=[{x:20,y:100},{x:-52,y:136}]
  const run={start:12,span:12,anchors}
  const s={time:11,battle:{wake:{run}}}
  assert.deepEqual(breadcrumbs(s),[])
  s.time=12
  assert.deepEqual(breadcrumbs(s),[{x:20,y:100,time:12}])
  s.time=30.9
  const halfway=breadcrumbs(s)
  assert.equal(halfway.length,19)
  assert.deepEqual(halfway.at(-1),{x:-16,y:118,time:30})
  s.time=48
  const full=breadcrumbs(s)
  assert.equal(full.length,37)
  assert.deepEqual(full.slice(0,19),halfway)
  assert.deepEqual(full.at(-1),{x:-52,y:136,time:48})
  s.time=999999
  assert.deepEqual(breadcrumbs(s),full)
})

test('an active chart history survives input replay and clears when the scene ends',()=>{
  for(const mode of ['offshore','ocean41','ocean']){
    const s=startEncounter(1987,false,0,true,mode)
    assert.deepEqual(breadcrumbs(s),[])
    const inputs=[[0,mode==='offshore'?'offshore':'ocean',0],[0,'fire',null]]
    assert.ok(order(s,'fire'))
    for(let i=0;i<9;i++)step(s)
    const before=structuredClone(s)
    const points=breadcrumbs(s)
    assert.equal(points.length,10)
    assert.deepEqual(s,before)
    const saved=encodeBattle(s,inputs)
    const restored=decodeBattle(saved).state
    assert.deepEqual(breadcrumbs(restored),points)
    // Moving the current chart markers cannot move the original artwork.
    restored.x+=100
    for(const contact of restored.contacts)contact.y+=100
    assert.deepEqual(breadcrumbs(restored),points)
    step(s)
    assert.deepEqual(breadcrumbs(s).slice(0,10),points)
    for(let i=0;i<36&&s.battle.wake.run;i++)step(s)
    assert.deepEqual(breadcrumbs(s),[])
  }
  assert.deepEqual(breadcrumbs({}),[])
})

test('mid-scene journal restores the exact breadcrumb sequence and mixed note state',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  const inputs=[[0,'ocean',0]]
  function input(key){
    assert.ok(order(s,key,null))
    inputs.push([s.time,key,null])
  }
  for(let i=0;i<5;i++)step(s)
  input('fire')
  const {span,windows,start}=s.battle.wake.run
  input('beat')
  const elapsed=span+windows[1]
  for(let i=0;i<elapsed;i++)step(s)
  input('beat')
  const points=breadcrumbs(s)
  assert.equal(points.length,elapsed+1)
  assert.equal(points[0].time,start)
  assert.deepEqual(s.battle.wake.run.notes,[false,true,null])
  const restored=decodeBattle(encodeBattle(s,inputs)).state
  assert.deepEqual(breadcrumbs(restored),points)
  assert.deepEqual(restored.battle.wake.run.notes,[false,true,null])
  for(let i=elapsed;i<3*span;i++){
    if(i===2*span+windows[2]){
      for(const state of [s,restored])assert.ok(order(state,'beat',null))
      assert.deepEqual(restored.battle.wake.run.notes,[false,true,true])
    }
    step(s)
    step(restored)
    assert.deepEqual(breadcrumbs(restored),breadcrumbs(s))
    assert.deepEqual(restored.battle.wake.run?.notes,s.battle.wake.run?.notes)
  }
  assert.equal(restored.battle.wake.run,null)
  assert.equal(restored.battle.wake.last,s.battle.wake.last)
})
