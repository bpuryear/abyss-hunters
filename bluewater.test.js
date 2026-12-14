import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter,planFor} from './planner.js'
import {transitConflict} from './traffic.js'
import {step,forecast,order} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {respond} from './combat-watch.js'

const start=seed=>startEncounter(seed,false,0,true,'ocean')
test('open ocean preserves ship dimensions and gate sizes on a longer mission',()=>{
  for(let seed=1;seed<=256;seed++){
    const s=start(seed),old=startEncounter(seed,false,0,true,true)
    const plan=planFor(seed,true)
    assert.equal(s.deadline,1320)
    assert.deepEqual(s.goal,plan.main)
    assert.deepEqual(s.battle.traffic.alternate,plan.alternate)
    assert.equal(s.goal.radius,old.goal.radius)
    assert.deepEqual(s.battle.c.fleet,old.battle.c.fleet)
    assert.equal(s.battle.traffic.opens-s.battle.traffic.closes,old.battle.traffic.opens-old.battle.traffic.closes)
    for(const v of s.contacts){
      assert.ok(Math.hypot(v.x,v.y)>(v.role==='Traffic'?6900:12000))
      assert.ok(Math.abs(v.x)<20000&&v.y<16000&&v.y>-10000)
    }
  }
})

test('direct passage forecast covers a late interruption and exact hold boundaries',()=>{
  const s=start(8),t=s.battle.traffic
  order(s,'guide')
  const f=forecast(s)
  assert.equal(f.arrival,860)
  assert.equal(f.points.at(-1).t,360)
  assert.equal(transitConflict(s,f.arrival),'Transit during hold')
  assert.equal(transitConflict(s,t.closes-s.goal.hold),undefined)
  assert.equal(transitConflict(s,t.opens-1),'Transit at entry')
  assert.equal(transitConflict(s,t.opens),undefined)
  order(s,'divert')
  assert.equal(transitConflict(s,t.closes),undefined)
})

test('later checkpoint restores ETA, traffic and both crew histories at the original scale',()=>{
  const s=start(1987),inputs=[[0,'ocean',0]]
  const command=k=>{order(s,k);inputs.push([s.time,k,null])}
  command('guide')
  command('fire')
  while(s.time<700){
    step(s)
    respond(s)
    if(s.time===36)command('fire')
    if(s.time===375)command('patch')
  }
  const copy=decodeBattle(encodeBattle(s,inputs)).state
  assert.deepEqual(copy,s)
  assert.equal(forecast(copy).arrival,269)
  while(!s.result){step(s);step(copy)}
  assert.deepEqual(copy,s)
  assert.equal(copy.result,'win')
  assert.equal(copy.time,980)
})

test('both approaches occur without reading the selected return passage',()=>{
  const seen=new Set()
  for(let seed=1;seed<=32;seed++){
    const a=start(seed),b=startEncounter(seed,true,0,true,'ocean')
    for(const s of [a,b]){
      order(s,'fire')
      for(let i=0;i<36;i++)step(s)
      assert.ok(s.battle.sweep.enter<s.deadline)
      seen.add(s.battle.sweep.lane)
    }
    assert.deepEqual(a.battle.sweep,b.battle.sweep)
  }
  assert.equal(seen.size,2)
})

test('the passage pair shifts together and the saved layout survives a retry',()=>{
  for(const [seed,shift] of [[97,0],[197,2700],[92,2700]]){
    const original=startEncounter(seed,false,0,true,'ocean41')
    const fresh=start(seed)
    for(const key of ['main','alternate']){
      assert.equal(fresh.battle.traffic[key].x-original.battle.traffic[key].x,shift)
    }
    for(const [version,state] of [[1,original],[2,fresh]]){
      const raw=encodeBattle(state,[[0,'ocean',0]])
      assert.equal(JSON.parse(raw)[0],version)
      const saved=decodeBattle(raw)
      assert.deepEqual(saved.state,state)
      assert.equal(encodeBattle(saved.state,saved.inputs),raw)
    }
  }
})
