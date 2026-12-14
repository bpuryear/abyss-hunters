import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {condition,setWater} from './integrity.js'
import {patchSeconds} from './patch.js'
import {order,sortie,step} from './sim.js'

function encounter(time){
  const s=prepareCrossing(sortie(newTheatre(1987,2),0))
  while(s.time<time&&!s.result)step(s)
  assert.equal(s.time,time)
  assert.equal(s.result,null)
  return s
}

for(const job of ['repair','patch']){
  for(const partial of [false,true]){
    test(job+' completion distinguishes '+(partial?'remaining leaks':'the last seal'),()=>{
      const s=encounter(partial?159:75),b=s.battle
      assert.equal(b.lastOwn,s.time)
      order(s,job)
      const duration=job==='repair'?60:patchSeconds
      assert.equal(job==='repair'?s.repairing:b.patch.remaining,duration)
      for(let i=1;i<duration;i++){
        step(s)
        assert.notEqual(b.cue,'clear')
      }
      step(s)
      assert.equal(s.result,null)
      assert.equal(condition(b.own).flooding,partial)
      assert.equal(b.cue,partial?'crewAck':'clear')
      step(s)
      assert.ok(!['clear','crewAck'].includes(b.cue))
    })
  }
}

test('water crossing the high threshold during repairs never signals all clear',()=>{
  const s=encounter(210),b=s.battle
  assert.equal(b.own.water,237)
  order(s,'repair')
  for(let i=0;i<3;i++)step(s)
  assert.equal(s.repairing,57)
  assert.equal(b.own.water,240)
  assert.equal(condition(b.own).flooding,true)
  assert.equal(b.cue,'waterRise')
})

test('support completion acknowledges work even when the water reaches zero',()=>{
  const s=encounter(75),b=s.battle
  assert.ok(order(s,'support',1))
  for(let i=0;i<15;i++)step(s)
  assert.equal(b.support.active,-1)
  assert.equal(b.own.water,0)
  assert.ok(condition(b.own).flooding)
  assert.equal(b.cue,'crewAck')
})

test('flooded workroom suspends once and acknowledges resumption as the water falls',()=>{
  const s=encounter(75),b=s.battle
  setWater(b.own,99)
  assert.equal(b.own.rooms[1],99)
  assert.ok(order(s,'support',1))
  step(s)
  assert.equal(b.own.rooms[1],100)
  assert.equal(b.cue,'crewCancel')
  step(s)
  assert.equal(b.support.left,60)
  assert.equal(b.cue,'')
  assert.ok(order(s,'pump'))
  step(s)
  assert.equal(b.own.rooms[1],99)
  assert.equal(b.support.left,59)
  assert.equal(b.cue,'crewAck')
  step(s)
  assert.equal(b.cue,'')
})

test('loss on the final repair tick cannot play a seal chime',()=>{
  const s=encounter(159)
  setWater(s.battle.own,540)
  order(s,'repair')
  while(!s.result&&s.repairing)step(s)
  assert.equal(s.time,219)
  assert.equal(s.result,'loss')
  assert.notEqual(s.battle.cue,'clear')
})
