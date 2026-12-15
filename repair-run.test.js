import test from 'node:test'
import assert from 'node:assert/strict'
import {holdDrill,encodeBattle,decodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {damageSheet,repairStop} from './damage-sheet.js'

function actualGap(s){
  return Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-s.goal.radius
}

for(const delay of [0,1]){
  test('journal #60 · repair after '+delay+'s predicts stop and official credit',()=>{
    const {state:s,inputs}=holdDrill()
    if(delay)step(s)
    const original=structuredClone(s)
    const gap=repairStop(s)
    const sheet=damageSheet(s)
    assert.match(sheet,/traffic blocks hold until 16:33/)
    assert.match(sheet,delay?/6 m inside/:/2 m outside/)
    assert.match(sheet,/data-detail="hull"/)
    assert.deepEqual(s,original)
    inputs.push([s.time,'repair',null])
    order(s,'repair')
    assert.equal(s.repairs,1)
    for(let i=0;i<60;i++){
      assert.ok(Math.abs(repairStop(s)-gap)<1e-6)
      step(s)
    }
    assert.equal(s.hull,100)
    assert.ok(Math.abs(actualGap(s)-gap)<1e-6)
    assert.equal(s.battle.plan.seconds,delay?12:0)
    assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
    assert.doesNotMatch(damageSheet(s),/data-detail="hull"/)
    while(!s.result)step(s)
    assert.equal(s.result,delay?'win':'loss')
  })
}

test('repair from five earned seconds keeps credit during every tick',()=>{
  const {state:s}=holdDrill()
  while(s.time<997)step(s)
  order(s,'repair')
  for(let i=0;i<=60;i++){
    assert.equal(s.battle.plan.seconds,5+i)
    if(i<60)step(s)
  }
  assert.match(damageSheet(s),/65s credited/)
})

test('no repair stop offered after deadline or when stores run out',()=>{
  const {state:s}=holdDrill()
  s.deadline=s.time+59
  assert.equal(repairStop(s),undefined)
  assert.match(damageSheet(s),/Past deadline/)
  s.repairs=0
  assert.match(damageSheet(s),/data-detail="hull" disabled/)
  assert.doesNotMatch(damageSheet(s),/repairStop/)
})
