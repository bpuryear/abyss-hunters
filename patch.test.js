import test from 'node:test'
import assert from 'node:assert/strict'
import {sortie,step,order,forecast} from './sim.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {patchOffer} from './patch.js'

function incident(seed=2){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  order(s,'guide')
  for(let i=0;i<75;i++)step(s)
  return s
}
test('emergency crew previews match actual circle entry without future events',()=>{
  const s=incident()
  s.battle.enemyAt=700
  const snapshot=structuredClone(s)
  const patched=forecast(s,true)
  assert.ok(patched.arrival)
  assert.ok(patched.arrival<(forecast(s).arrival??Infinity))
  assert.deepEqual(s,snapshot)
  assert.ok(order(s,'patch'))
  for(let i=1;i<=patched.arrival;i++){
    step(s)
    assert.equal(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius,i===patched.arrival)
  }
})
test('patch keeps speed order and suspends pumps for 30 ticks including final flooding',()=>{
  const s=incident(),b=s.battle,kits=s.repairs,speed=s.targetSpeed,water=b.own.water
  order(s,'pump')
  assert.ok(b.pumping)
  assert.ok(order(s,'patch'))
  assert.ok(!b.pumping)
  for(const key of ['pump','repair','priority','patch'])assert.equal(order(s,key,0),false)
  assert.equal(s.repairs,kits-1)
  for(let i=0;i<29;i++)step(s)
  assert.equal(s.speed,4)
  assert.equal(b.own.drive,1)
  step(s)
  assert.equal(b.own.water,water+30)
  assert.equal(b.own.drive,0)
  assert.equal(s.targetSpeed,speed)
  step(s)
  assert.ok(s.speed>4)
  assert.ok(!patchOffer(s))
})
test('passing or timing out preserves the kit and allows a later call',()=>{
  for(const pass of [true,false]){
    const s=incident(),kits=s.repairs
    if(pass)order(s,'declinePatch')
    else for(let i=0;i<18;i++)step(s)
    assert.equal(order(s,'patch'),false)
    assert.equal(s.repairs,kits)
    s.battle.lastOwn=++s.time
    assert.ok(patchOffer(s))
    delete s.single
    assert.equal(order(s,'patch'),false)
  }
})
test('patch rejects lethal flooding and only removes one damage mark',()=>{
  const s=incident(),m=s.battle.own
  m.drive=2
  m.water=510
  assert.ok(patchOffer(s).unsafe)
  assert.equal(order(s,'patch'),false)
  m.water=0
  assert.ok(order(s,'patch'))
  for(let i=0;i<30;i++)step(s)
  assert.equal(m.drive,1)
  assert.equal(m.latest,'drive')
  assert.match(s.battle.patch.result,/Damage remains/)
})
