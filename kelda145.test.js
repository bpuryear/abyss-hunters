import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter,planFor} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,retryAt} from './single-check.js'

test('Broken convoy previews match both routes and preserve typed watch numbers',()=>{
  for(const [seed,weather] of [[8,'Calm'],[1,'Settled'],[4,'Gale'],[15,'Calm']]){
    for(const outer of [true,false]){
      const helm=outer?'manual':'auto'
      const p=planFor(seed,'kelda145',{outer,helm})
      const s=startEncounter(seed,outer,1,true,'kelda145',helm)
      assert.equal(p.weather,weather)
      assert.equal(s.battle.weather,weather)
      assert.equal(s.battle.rival,'Kelda')
      assert.equal(s.battle.index,1)
      assert.equal(s.battle.duty,undefined)
      assert.equal(s.battle.support.left,90)
      assert.equal(s.battle.guided,!outer)
      assert.deepEqual(s.goal,outer?p.alternate:p.main)
      assert.ok(s.log.at(-1).includes('Kelda')&&s.log.at(-1).includes(s.goal.name))
      assert.equal(s.goal.name,outer?'Outer reach':'North passage')
    }
  }
  assert.ok(startEncounter(15,false,0,true,'ocean112').battle.duty)
})
test('version 16 restores and branches Kelda without changing legacy departures',()=>{
  for(const seed of [15,8]){
    const s=startEncounter(seed,true,2,true,'kelda145','manual')
    const inputs=[[0,'kelda145',5,'manual']]
    for(let i=0;i<180;i++){step(s);respond(s)}
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],16)
    assert.deepEqual(decodeBattle(raw).state,s)
    assert.throws(()=>encodeBattle(s,[[0,'ocean112',5,'manual']]))
    while(!s.result&&s.time<s.deadline){step(s);respond(s)}
    assert.ok(s.result)
    for(const time of [0,120]){
      const branch=retryAt(s,inputs,decodeBattle(raw).review[time])
      assert.equal(branch.state.time,time)
      assert.equal(branch.state.battle.rival,'Kelda')
      assert.deepEqual(branch.inputs,inputs)
    }
  }
  const old='[15,15,331,[[0,"ocean112",1,"auto"],[0,"speed",16],[300,"speed",20]],1013007050]'
  const copy=decodeBattle(old)
  assert.equal(encodeBattle(copy.state,copy.inputs),old)
})
