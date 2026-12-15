import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {newWake,pulse,wakeOrder,beginWake,finishWake} from './resonance.js'
import {setWater} from './integrity.js'
import {order,step} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'

const fresh=()=>startEncounter(1987,false,0,true,true)
test('each sweep accepts one input and the optional bonus resolves exactly once',()=>{
  for(const card of [0,1,2])for(let mask=0;mask<8;mask++){
    const s=fresh(),b=s.battle
    setWater(b.own,210)
    assert.ok(wakeOrder(s,'card',card))
    beginWake(s)
    assert.equal(wakeOrder(s,'card',0),false)
    let score=0
    for(let i=0;i<3;i++){
      const good=!!(mask&(1<<i))
      s.time=i*6+(good?b.wake.run.windows[i]:0)
      assert.equal(pulse(s).open,good)
      assert.ok(wakeOrder(s,'beat',null))
      assert.equal(wakeOrder(s,'beat',null),false)
      score+=Number(good)
    }
    assert.equal(finishWake(s),card===1?Math.max(0,score-1):1)
    finishWake(s)
    assert.equal(b.support.left,60+(card===0?5*score:0))
    assert.equal(s.repairs,2)
    assert.equal(b.own.water,210-(card===2?60*score:0))
    assert.equal(b.own.rooms.reduce((a,v)=>a+v,0),b.own.water)
    assert.equal(wakeOrder(s,'beat',null),false)
  }
})

test('empty stock rotates, invalid choices reject and old watches keep their original layout',()=>{
  const s=fresh()
  assert.deepEqual(s.battle.wake,newWake())
  for(const value of [-1,3,1.2,'0',null])assert.equal(order(s,'card',value),false)
  for(const card of [2,1,1,0,0,0]){
    assert.ok(order(s,'card',card))
    beginWake(s)
    finishWake(s)
    if(!s.battle.wake.stock[card])assert.equal(order(s,'card',card),false)
  }
  assert.deepEqual(s.battle.wake.stock,[0,0,0])
  const legacy=startEncounter(97,true,1)
  assert.deepEqual(decodeBattle(encodeBattle(legacy,[[0,'plan',3]])).state,legacy)
  assert.equal(legacy.battle.wake,undefined)
  assert.equal(order(legacy,'card',1),false)
})

test('open-water journal preserves card stock, missed and caught beats, and earned crew supplies',()=>{
  for(let card=0;card<3;card++){
    const s=fresh(),inputs=[[0,'offshore',0]]
    function input(key,v=null){
      assert.ok(order(s,key,v))
      inputs.push([s.time,key,v])
    }
    input('card',card)
    input('fire')
    for(let i=0;i<=18;i++){
      const p=pulse(s)
      if(p&&!p.played&&(p.index===0||p.open))input('beat')
      const restored=decodeBattle(encodeBattle(s,inputs))
      assert.deepEqual(restored.state,s)
      assert.equal(s.battle.wake.stock.reduce((a,v)=>a+v),s.battle.ammo)
      step(s)
    }
    assert.match(s.battle.wake.last,/2\/3/)
  }
})

test('the journal rebuilds only the last completed rhythm as a detached snapshot',()=>{
  const s=startEncounter(1987,false,0,true,'ocean'),w=s.battle.wake
  const inputs=[[0,'ocean',0]]
  for(let i=0;i<2;i++){
    if(i)step(s) // Shift the next pattern by one clock tick.
    const previous=w.lastPattern
    assert.ok(order(s,'fire',null))
    inputs.push([s.time,'fire',null])
    const {span,windows}=w.run
    assert.equal(w.lastPattern,previous)
    assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state.battle.wake.lastPattern,previous)
    for(let tick=0;tick<3*span;tick++)step(s)
    assert.equal(w.run,null)
    assert.notDeepEqual(w.lastPattern,previous)
    assert.notEqual(w.lastPattern.windows,windows)
    assert.deepEqual(w.lastPattern,{span,windows})
    const restored=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(restored.state,s)
    assert.deepEqual(restored.inputs,inputs)
  }
})

import {eventReadout} from './watch-line.js'
import {shotAt} from './combat-watch.js'

test('Echo can lose contact, hold for one stage or reach full lock without changing supplies',()=>{
  for(let count=0;count<=3;count++){
    const s=fresh(),b=s.battle,inputs=[[0,'offshore',0]]
    const target=s.contacts.find(v=>v.id===b.selected)
    const {speed,hit}=target
    function input(key,value=null){
      assert.ok(order(s,key,value))
      inputs.push([s.time,key,value])
    }
    input('card',1)
    input('fire')
    while(s.time<18){
      const p=pulse(s)
      if(p.index<count&&p.open&&!p.played)input('beat')
      step(s)
    }
    assert.equal(s.repairs,2)
    assert.equal(b.ammo,5)
    assert.equal(target.loss,Math.max(0,count-1))
    assert.equal(!!b.secured,count===3)
    if(count<2){
      assert.equal(target.hit,hit)
      assert.equal(target.speed,speed)
      assert.equal(shotAt(s),undefined)
      assert.equal(eventReadout(s).title,'Contact lost')
    }else assert.match(eventReadout(s).title,/Impact/)
    assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  }
})

test('longer scenes give the same three chances and keep their original clock',()=>{
  for(const [distance,span] of [[2000,6],[3900,8],[4400,10],[5100,12]]){
    const s=fresh(),b=s.battle,v=s.contacts.find(v=>v.id===b.selected)
    v.x=s.x+distance
    v.y=s.y
    order(s,'card',1)
    order(s,'fire')
    assert.equal(b.pending,3*span)
    for(let i=0;i<span*3;i++){
      const p=pulse(s)
      assert.equal(p.index,Math.floor(i/span))
      if(p.open&&!p.played)assert.ok(order(s,'beat',null))
      step(s)
    }
    assert.equal(v.loss,2)
    assert.equal(v.hit,span*3)
  }
})
