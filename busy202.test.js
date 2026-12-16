import {resumeBrief} from './resume-brief.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {busyJournal} from './busy202.js'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

test('three concurrent jobs survive a regional reload and finish once in order',()=>{
  function advance(s,until){
    while(s.time<until&&!s.result){
      step(s)
      respond(s)
    }
    assert.equal(s.time,until)
    assert.ok(!s.result)
  }

  const mode='ocean199-2'
  const live=startEncounter(1987,false,0,true,mode,'manual')
  live.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']]
  advance(live,375)
  for(const [key,value] of [['support',0],['repair',null],['survey','Visual']]){
    order(live,key,value)
    record(inputs,live,key,value)
    if(key==='repair')respond(live)
  }
  assert.equal(encodeBattle(live,inputs),busyJournal)
  const {state:s}=decodeBattle(busyJournal)
  assert.deepEqual(s,live)
  assert.equal(s.repairing,60)
  assert.equal(s.battle.support.active,0)
  assert.equal(s.battle.observation.until-s.time,12)

  for(const t of [386,387,419,420,434,435,436]){
    advance(live,t)
    advance(s,t)
    assert.deepEqual(s,live)
    assert.deepEqual(s.battle.reports166.map(r=>r.time),t<387?[]:[387])
    assert.equal(s.battle.support.active,t<420?0:-1)
    assert.equal(s.repairs,t<420?1:2)
    assert.equal(s.repairing,Math.max(0,435-t))
    assert.equal(s.targetSpeed,0)
  }
  assert.equal(s.battle.support.left,15)
  assert.equal(s.log.filter(line=>line.includes('Workshop complete')).length,1)
  assert.equal(s.log.filter(line=>line.includes('Repairs complete')).length,1)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,live)
})

test('a pending result never displaces the next job or the stopped engine order',()=>{
  const {state:s}=decodeBattle(busyJournal)
  assert.equal(resumeBrief(s).status,'East exit selected · Report in 12s · Workshop 45s · Repair 60s · Stay stopped')
  // Presentation stress case. The history and unreported details stay private.
  s.battle.wake.run={card:1}
  s.battle.support.progress[0]=43
  s.battle.repairResume=true
  const before=structuredClone(s)
  const brief=resumeBrief(s)
  assert.match(brief.orders,/Result pending$/)
  assert.equal(brief.status,'East exit selected · Workshop 2s · Report in 12s · Repair 60s · 16 kn queued')
  assert.deepEqual(s,before)
  s.battle.own.rooms[0]=100
  assert.equal(resumeBrief(s).status,'East exit selected · Report in 12s · Repair 60s · 16 kn queued · Workshop blocked')
})
