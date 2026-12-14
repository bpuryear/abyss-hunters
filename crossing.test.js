import assert from 'node:assert/strict'
import test from 'node:test'
import {newTheatre} from './breakwater.js'
import {sortie,order,step} from './sim.js'
import {cameraEvent} from './playback.js'
import {prepareCrossing,escortAt} from './crossing.js'
import {eventReadout,laneReadout} from './watch-line.js'
import {withdrawal} from './theatre-ui.js'

function fresh(seed=1987){
  return prepareCrossing(sortie(newTheatre(seed,2),0))
}
function start(seed){
  const s=fresh(seed)
  order(s,'fire')
  while(s.time<18)step(s)
  return s
}
test('Camera preview and outcome stay with the commitment after a selection change',()=>{
  const s=fresh()
  order(s,'fire')
  s.battle.selected='C05'
  while(s.time<16)step(s)
  assert.deepEqual(cameraEvent(s),{id:'C04',preview:true})
  assert.match(eventReadout(s).text,/Petrel · 00:02/)
  step(s);step(s)
  assert.deepEqual(cameraEvent(s),{id:'C04'})
  assert.equal(s.battle.selected,'C05')
  assert.match(eventReadout(s).text,/Petrel · Damaged/)
  assert.match(s.battle.report,/Petrel.*Tern inbound/)
  assert.equal(s.log[0],s.battle.report)
})
test('Escort uses public activity and traffic only. Changing orders cannot reroll the pass',()=>{
  const s=fresh(3),other=fresh(3)
  order(other,'divert')
  other.x+=560
  for(const v of [s,other]){
    order(v,'fire')
    for(let i=0;i<18;i++)step(v)
  }
  assert.deepEqual(s.battle.sweep,other.battle.sweep)
  for(let i=0;i<20;i++){
    order(other,'divert')
    step(s);step(other)
    assert.deepEqual(s.contacts[3],other.contacts[3])
  }
})
test('Public intervals match actual positions on both routes',()=>{
  const lanes=new Set()
  for(let seed=1;seed<=48;seed++){
    const s=start(seed),b=s.battle,pass=b.sweep
    lanes.add(pass.lane)
    b.enemyAt=700
    s.targetSpeed=0
    while(!s.result&&s.time<=pass.clear){
      const expected=s.time>=pass.enter&&s.time<pass.clear
      assert.equal(escortAt(s,pass.lane),expected)
      const v=s.contacts[3],g=b.traffic[pass.lane]
      assert.equal(Math.hypot(v.x-g.x,v.y-g.y)<=g.radius,expected)
      step(s)
    }
  }
  assert.equal(lanes.size,2)
})
test('Arrival on the last hold tick resets progress. Only consecutive open ticks count',()=>{
  const s=start(),b=s.battle
  b.enemyAt=700
  order(s,'fire')
  order(s,'divert')
  s.speed=s.targetSpeed=0
  while(s.time<b.sweep.enter-12)step(s)
  s.x=s.goal.x;s.y=s.goal.y
  for(let i=0;i<11;i++)step(s)
  assert.equal(b.plan.seconds,11)
  step(s)
  assert.equal(b.plan.seconds,0)
  assert.match(withdrawal(s),/Tern holds/)
  while(!s.result)step(s)
  assert.equal(s.result,'win')
  assert.equal(s.time,b.sweep.clear+11)
})
test('Transit departure cannot falsely report the route open during a second closure',()=>{
  const s=start(3),b=s.battle
  b.enemyAt=700
  s.targetSpeed=0
  while(s.time<b.traffic.opens)step(s)
  assert.match(laneReadout(s,'main').text,/Tern holds/)
  assert.doesNotMatch(b.report,/open again/)
})
test('Overlapping closures show the later release from the first blocked second',()=>{
  const s=start(3),b=s.battle
  b.enemyAt=700
  s.targetSpeed=0
  while(s.time<b.traffic.closes)step(s)
  const hold=laneReadout(s,'main')
  assert.equal(hold.closed,true)
  assert.match(hold.text,/Tern/)
  const remaining=b.sweep.clear-s.time
  assert.ok(hold.text.includes(String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')))
})
