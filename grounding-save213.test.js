import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {breachHistory} from './breach.js'
import {record,saveBattle,loadBattle} from './single-check.js'
import {poseBuffer} from './playback.js'
import {syncGrounding} from './ocean.js'

function dive(){
  const mode='ocean207-2'
  const state=startEncounter(1987,false,0,true,mode,'manual')
  state.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']]
  const history=breachHistory()
  history.sample(state)
  function command(key,value){
    order(state,key,value)
    record(inputs,state,key,value)
    if(key==='repair')respond(state)
  }
  function advance(time){
    while(state.time<time){
      step(state)
      assert.ok(!state.result)
      respond(state)
      history.sample(state)
    }
  }
  function reload(){
    const data=new Map()
    const storage={
      getItem:key=>data.get(key)??null,
      setItem:(key,value)=>data.set(key,value),
      removeItem:key=>data.delete(key)
    }
    assert.equal(saveBattle(state,inputs,undefined,storage),true)
    const saved=loadBattle(storage)
    assert.deepEqual(saved.state,state)
    assert.deepEqual(saved.inputs,inputs)
    assert.deepEqual(saved.breaches.grounding,history.grounding)
    assert.deepEqual(saved.breaches.silt,history.silt)
    assert.deepEqual(saved.breaches.scars,history.scars)
    return saved
  }
  command('depth',220)
  return {state,history,command,advance,reload}
}

test('a light seabed scrape outlasts the sediment trail without becoming a breach on reload',()=>{
  const {state,history,command,advance,reload}=dive()
  advance(72)
  assert.deepEqual(history.grounding,[])
  advance(73)
  const previous=history.grounding[0].severity
  advance(74)
  assert.equal(state.battle.pressure.grounded,true)
  const saved=reload()
  const [mark]=saved.breaches.grounding
  assert.equal(saved.breaches.grounding.length,1)
  assert.equal(mark.time,73)
  assert.equal(mark.previous,previous)
  assert.equal(mark.changed,74)
  assert.equal(mark.bay,0)
  assert.ok(mark.severity>0&&mark.severity<1)
  assert.ok(Math.abs(mark.severity-(100-state.hull)/3)<1e-6)
  command('depth',38)
  advance(95)
  assert.equal(state.battle.pressure.grounded,false)
  assert.deepEqual(history.silt,[])
  assert.deepEqual([...history.scars],[0,0,0])
  assert.deepEqual(reload().breaches.grounding,[mark])
})

test('resuming during a grounding and sealing the leak keeps the original stern scuff',()=>{
  const {state,history,command,advance,reload}=dive()
  advance(76)
  const previous=history.grounding[0].severity
  advance(87)
  assert.equal(state.battle.own.drive,1)
  assert.equal(state.battle.pressure.grounded,true)
  assert.deepEqual(history.grounding,[{bay:0,time:73,severity:1,previous,changed:77}])
  const restored=reload()
  command('depth',38)
  command('repair')
  assert.equal(state.repairing,60)
  order(restored.state,'depth',38)
  order(restored.state,'repair')
  respond(restored.state)
  for(let t=88;t<=147;t++){
    advance(t)
    step(restored.state)
    respond(restored.state)
    restored.breaches.sample(restored.state)
  }
  assert.deepEqual(restored.state,state)
  assert.equal(state.repairing,0)
  assert.equal(state.hull,100)
  assert.equal(state.battle.own.drive,0)
  assert.equal(state.battle.own.water,0)
  assert.deepEqual(history.silt,[])
  assert.equal(history.closed[0],147)
  const repaired=reload()
  assert.deepEqual(repaired.breaches.grounding,[{bay:0,time:73,severity:1,previous,changed:77}])
  assert.deepEqual(repaired.breaches.grounding,restored.breaches.grounding)
  assert.deepEqual(repaired.breaches.closed,history.closed)
})

test('sampling a paused or just-restored tick twice preserves the same visual history',()=>{
  const {state,history,advance,reload}=dive()
  function snapshot(h){
    const profile=new Float32Array(27)
    h.profile(profile)
    return structuredClone({
      profile,marks:h.grounding,silt:h.silt,scars:h.scars,opened:h.opened,
      trail:Array.from({length:9},(_,i)=>h.atImpact(state.time+1-i))
    })
  }
  for(const time of [74,89]){
    advance(time)
    const expected=snapshot(history)
    history.sample(state)
    assert.deepEqual(snapshot(history),expected)
    const restored=reload()
    restored.breaches.sample(restored.state)
    assert.deepEqual(snapshot(restored.breaches),expected)
  }
  // A distinct patrol at the same second must not inherit any marks.
  const clean=dive()
  clean.command('depth',38)
  clean.advance(state.time)
  history.sample(clean.state)
  assert.deepEqual(history.grounding,[])
  assert.deepEqual(history.silt,[])
  assert.deepEqual([...history.scars],[0,0,0])
})

test('grounding wear follows the hull through manual pause, automatic stop and reload',()=>{
  const {state,history,advance,reload}=dive()
  const poses=poseBuffer()
  advance(73)
  poses.sample(state)
  advance(74)
  assert.equal(history.grounding[0].changed,state.time)
  function age(buffer,s,breaches,acc){
    const {pose,poseFraction}=buffer.read(s,acc)
    let elapsed
    const boat={userData:{setGrounding(marks,now){elapsed=now-marks[0].changed}}}
    syncGrounding(boat,pose,breaches,poseFraction)
    return elapsed
  }
  assert.equal(age(poses,state,history,.25),.25)
  poses.align()
  assert.equal(age(poses,state,history,0),1)
  const saved=reload()
  const restored=poseBuffer()
  assert.equal(age(restored,saved.state,saved.breaches,0),1)
  assert.equal(age(restored,saved.state,saved.breaches,.5),1)
})
