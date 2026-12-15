import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {convoyEvent} from './convoy.js'
import {convoyAtOuter} from './traffic.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const sail=(seed,mode='crossing')=>startEncounter(seed,true,0,true,mode)
const inputs=[[0,'crossing',1]]

test('a classic 197 save preserves its original breakdown and new departures skip both notices',()=>{
  const raw='[3,197,400,[[0,"crossing",1]],4000930130]'
  const old=decodeBattle(raw)
  assert.equal(old.state.battle.convoy.members[1].job,'Engine trouble')
  assert.equal(encodeBattle(old.state,old.inputs),raw)
  const s=sail(197)
  while(s.time<400){
    step(s)
    assert.equal(convoyEvent(s.battle.convoy,s.time),'')
  }
  assert.deepEqual(s.battle.convoy.history.G2,[{time:0,job:'Under way'}])
  const save=encodeBattle(s,inputs)
  assert.equal(JSON.parse(save)[0],4)
  const restored=decodeBattle(save).state
  assert.deepEqual(restored,s)
  assert.equal(encodeBattle(restored,inputs),save)
  assert.throws(()=>encodeBattle(s,[[0,'ocean',1]]))
  while(s.time<500){
    step(s)
    step(restored)
    assert.equal(convoyEvent(s.battle.convoy,s.time),'')
  }
  assert.deepEqual(restored,s)
})

test('no breakdown does not prevent a traffic yield or actual occupation of Outer reach',()=>{
  const s=sail(3)
  let yielded=false
  while(!s.result&&s.time<909){
    step(s)
    assert.equal(convoyEvent(s.battle.convoy,s.time),'')
    if(s.battle.convoy.members[0].job==='Yielding')yielded=true
  }
  assert.ok(yielded)
  assert.equal(convoyAtOuter(s).name,'Bergen')
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
})

test('97 · a clear sailing changes live entry time without changing the departure geometry',()=>{
  const current=sail(97),classic=sail(97,'crossing75')
  assert.deepEqual(current.battle.convoy.members,classic.battle.convoy.members)
  assert.deepEqual(current.battle.traffic,classic.battle.traffic)
  assert.equal(current.battle.weather,classic.battle.weather)
  for(const [s,entry] of [[current,760],[classic,934]]){
    while(!s.result&&!convoyAtOuter(s))step(s)
    assert.equal(s.time,entry)
    assert.equal(convoyAtOuter(s).name,'Bergen')
  }
})

test('the sailing follows the encounter number across route, crew and helm choices',()=>{
  for(const seed of [0,3,63,97,145,197,0xffffffff]){
    const service=sail(seed).battle.convoy.service
    const alternate=startEncounter(seed,false,2,true,'crossing','auto')
    assert.equal(alternate.battle.convoy.service,service)
    const saved=encodeBattle(alternate,[[0,'crossing',4,'auto']])
    assert.deepEqual(decodeBattle(saved).state,alternate)
    assert.ok(sail(seed,'ocean').battle.convoy.service>0)
  }
})
