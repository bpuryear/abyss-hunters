import test from 'node:test'
import assert from 'node:assert/strict'
import {parseEncounter,planFor,startEncounter} from './planner.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {order,sortie,step} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const reference=seed=>prepareCrossing(sortie(newTheatre(seed,2),0))

test('encounter field accepts unsigned decimal identifiers including both bounds',()=>{
  for(const seed of [0,1,1987,2147483648,4294967295])
    assert.equal(parseEncounter(String(seed)),seed)
  for(const field of ['', '  ', '-1', '1.25', '2e3', '0x20', '1 2', '97x',
    'NaN', 'Infinity', '4294967296', '999999999999999999999', '<b>92</b>'])
    assert.equal(parseEncounter(field),null,field)
})

test('featured encounters keep the advertised weather, distances and passage times',()=>{
  for(const [seed,weather,main,alternate,closes,opens] of [
    [97,'Calm',918,1012,103,197],
    [197,'Settled',1180,1183,159,253],
    [92,'Gale',1688,1583,188,282]
  ]){
    const p=planFor(seed)
    const distance=g=>Math.ceil(Math.hypot(g.x,g.y)-g.radius)
    assert.deepEqual([p.seed,p.weather,distance(p.main),distance(p.alternate),p.closes,p.opens,p.deadline],
      [seed,weather,main,alternate,closes,opens,330])
  }
})

test('256 previews match independently generated Single battle starts',()=>{
  const counts={Calm:0,Settled:0,Gale:0}
  for(let seed=1;seed<=256;seed++){
    const s=reference(seed),t=s.battle.traffic,p=planFor(seed)

    assert.equal(p.seed,seed)
    assert.equal(p.weather,s.battle.weather)
    counts[p.weather]++
    assert.deepEqual([p.main,p.alternate],[t.main,t.alternate],'seed '+seed)
    assert.deepEqual([p.closes,p.opens,p.deadline],[t.closes,t.opens,s.deadline])
    assert.ok(p.closes>=85&&p.closes<=210&&p.opens-p.closes>=72&&p.opens-p.closes<=106)
    assert.deepEqual(startEncounter(seed,false,0,false),s)
  }
  assert.deepEqual(counts,{Calm:84,Settled:87,Gale:85})
})

test('Outer reach starts as one tick-zero diversion and resumes with the same state',()=>{
  const seed=92,s=startEncounter(seed,true,0,false),expected=reference(seed)
  assert.ok(order(expected,'divert'))
  assert.deepEqual(s,expected)
  assert.equal(s.goal.name,'Outer reach')
  const tick=boat=>{step(boat);respond(boat)}
  for(let i=0;i<100;i++)tick(s)
  const inputs=[[0,'divert',null]]
  const restored=decodeBattle(encodeBattle(s,inputs))
  assert.ok(restored)
  assert.deepEqual(restored.inputs,inputs)
  assert.deepEqual(restored.state,s)
  assert.equal(restored.review.length,101)
  assert.ok(restored.review.slice(1).every(f=>f.alternate))
  for(let i=0;i<60;i++){tick(s);tick(restored.state)}
  assert.deepEqual(restored.state,s)
  assert.deepEqual(startEncounter(seed,false,0,false),reference(seed))
})

test('all departure choices survive a replay and retain their initial review frame',()=>{
  for(const seed of [0,97,197,92,1987,4294967295])for(let code=0;code<6;code++){
    const outer=!!(code%2),watch=Math.floor(code/2)
    const s=startEncounter(seed,outer,watch)
    assert.equal(s.repairs,[2,1,3][watch])
    assert.equal(s.battle.support.left,[60,90,30][watch])
    const time=s.battle.enemyAt
    for(let i=0;i<time;i++){step(s);respond(s)}
    assert.equal(s.battle.lastOwn,time)
    const out=decodeBattle(encodeBattle(s,[[0,'plan',code]]))
    assert.equal(out.review[0].alternate,outer)
    assert.deepEqual(out.state,s)
    assert.deepEqual(out.inputs,[[0,'plan',code]])
  }
})

test('opening variation is deterministic, bounded and separate from legacy checkpoints',()=>{
  assert.deepEqual(startEncounter(1987),reference(1987))
  const times=new Set()
  for(let seed=1;seed<=128;seed++){
    const t=startEncounter(seed).battle.enemyAt
    assert.ok(t>=51&&t<=99)
    assert.equal(startEncounter(seed,true,2).battle.enemyAt,t)
    times.add(t)
  }
  assert.ok(times.size>30)
  const s=reference(97)
  assert.equal(decodeBattle(encodeBattle(s,[])).state.battle.enemyAt,75)
  for(const row of [[0,'plan',6],[0,'plan',-1],[0,'plan',1.5],[0,'plan','0'],[1,'plan',0]])
    assert.throws(()=>encodeBattle(s,[row]))
})
