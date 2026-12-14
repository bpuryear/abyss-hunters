import test from 'node:test'
import assert from 'node:assert/strict'
import {integrity,validIntegrity,tickIntegrity,breach} from './integrity.js'
import {prepareCrossing} from './crossing.js'
import {newTheatre} from './breakwater.js'
import {sortie,order,step,forecast} from './sim.js'

test('room ledger is local to Single and cannot change the aggregate timeline',()=>{
  for(const action of ['idle','pump','patch','repair']){
    const s=sortie(newTheatre(1987,2),0)
    assert.equal(s.battle.own.rooms,undefined)
    prepareCrossing(s)
    assert.equal(s.battle.foe.rooms,undefined)
    const classic=structuredClone(s)
    delete classic.battle.own.rooms
    while(!s.result){
      if(s.time===159){
        assert.deepEqual(s.battle.own.rooms,[0,84,0])
        if(action!=='idle')for(const state of [s,classic])order(state,action)
        const before=structuredClone(s)
        forecast(s)
        assert.deepEqual(s,before)
      }
      step(s)
      step(classic)
      const {rooms,...aggregate}=s.battle.own
      assert.ok(validIntegrity(s.battle.own))
      assert.deepEqual(aggregate,classic.battle.own)
      if(s.time===189&&action==='patch'){
        assert.equal(aggregate.trim,0)
        assert.deepEqual(rooms,[0,129,45])
      }
    }
    assert.equal(s.result,classic.result)
    assert.equal(s.time,classic.time)
    if(action==='idle')assert.deepEqual(s.battle.own.rooms,[200,200,200])
  }
})

test('overflow spreads without creating damage and repair drains its own bay first',()=>{
  const m={...integrity(),rooms:[0,0,0]}
  breach(m,0)
  for(let t=0;t<400;t++)tickIntegrity(m,false)
  assert.deepEqual(m.rooms,[200,100,100])
  assert.equal(m.helm+m.trim,0)
  for(let t=0;t<60;t++)tickIntegrity(m,true,0)
  assert.deepEqual(m.rooms,[0,60,100])
  assert.equal(m.water,160)
  assert.ok(validIntegrity(m))
  assert.ok(!validIntegrity({...m,rooms:[0,60,99]}))
  for(let t=0;t<40;t++)tickIntegrity(m,false)
  assert.deepEqual(m.rooms,[0,0,0])
})
