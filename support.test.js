import test from 'node:test'
import assert from 'node:assert/strict'
import {integrity,tickIntegrity,validIntegrity} from './integrity.js'
import {newSupport,chooseSupport,supportState,tickSupport} from './support.js'

function watch(rooms=[0,0,0]){
  const own={...integrity(),rooms,water:rooms.reduce((a,b)=>a+b,0)}
  return {single:true,repairs:2,battle:{own,lastOwn:75,support:newSupport()}}
}
function work(s,n){
  for(let i=0;i<n;i++)assert.equal(tickSupport(s),undefined)
}
test('support only starts after the first Single incident and stops at loss',()=>{
  const s=watch()
  s.single=false
  assert.equal(chooseSupport(s,0),false)
  s.single=true
  s.battle.lastOwn=-100
  for(const i of [0,1,2])assert.equal(chooseSupport(s,i),false)
  s.battle.lastOwn=75
  for(const i of [null,3,-2,1.5,'1'])assert.equal(chooseSupport(s,i),false)
  assert.ok(chooseSupport(s,0))
  s.result='loss'
  work(s,60)
  assert.equal(s.battle.support.left,60)
})
test('reassignment and pause preserve work, with one kit and one shared minute',()=>{
  const s=watch()
  chooseSupport(s,0)
  work(s,30)
  assert.ok(chooseSupport(s,-1))
  work(s,10)
  assert.ok(chooseSupport(s,1))
  work(s,14)
  assert.equal(typeof tickSupport(s),'string')
  assert.equal(chooseSupport(s,1),false)
  assert.equal(chooseSupport(s,2),false)
  assert.ok(chooseSupport(s,0))
  work(s,14)
  assert.equal(s.repairs,2)
  assert.equal(typeof tickSupport(s),'string')
  assert.equal(s.repairs,3)
  assert.deepEqual(s.battle.support,{active:-1,left:0,progress:[45,15,0]})
  assert.equal(chooseSupport(s,0),false)
  work(s,30)
  assert.equal(s.repairs,3)
})
test('a half-full paired room suspends the final work tick until drainage',()=>{
  for(const i of [0,1,2]){
    const s=watch(),m=s.battle.own
    m.rooms[i]=m.water=99
    m[['drive','helm','trim'][i]]=1
    assert.ok(chooseSupport(s,i))
    work(s,supportState(s,i).remaining-1)
    const saved=structuredClone(s.battle.support)
    tickIntegrity(m,false)
    assert.equal(supportState(s,i).blocked,true)
    work(s,20)
    assert.deepEqual(s.battle.support,saved)
    tickIntegrity(m,false,undefined,true)
    assert.equal(typeof tickSupport(s),'string')
    assert.ok(supportState(s,i).done)
    assert.ok(validIntegrity(m))
  }
})
test('quarters drain only one fullest section and never take extra water from a tie',()=>{
  for(const [rooms,expected] of [
    [[10,15,80],[10,15,35]],[[24,24,4],[0,24,4]],[[0,0,0],[0,0,0]]
  ]){
    const s=watch(rooms)
    chooseSupport(s,1)
    work(s,14)
    tickSupport(s)
    assert.deepEqual(s.battle.own.rooms,expected)
    assert.ok(validIntegrity(s.battle.own))
  }
})
test('stores conserve the ledger and a shallow preview cannot consume live work',()=>{
  for(const rooms of [[0,0,0],[40,50,20],[199,180,99]]){
    const s=watch(rooms)
    chooseSupport(s,2)
    work(s,29)
    const before=structuredClone(s)
    const preview={...s,battle:{...s.battle,own:{...s.battle.own}}}
    tickSupport(preview)
    assert.deepEqual(s,before)
    assert.equal(preview.battle.own.water,Math.max(0,s.battle.own.water-130))
    assert.ok(validIntegrity(preview.battle.own))
    tickSupport(s)
    assert.deepEqual(s,preview)
    assert.equal(chooseSupport(s,2),false)
  }
})
