import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,order,step} from './sim.js'
import {newFront,advance} from './front.js'
import {savePatrol,loadPatrol} from './save.js'

function begin(seed=1987,index=0){
  const s=sortie(newFront(seed),index)
  while(s.phase!=='contest')step(s)
  order(s,'speed',0)
  return s
}
function resolve(s,move){
  order(s,'move',move)
  const due=s.battle.due
  while(s.time<due&&!s.result)step(s)
}
test('all deployments can stop within the sector before the first contest',()=>{
  for(let i=0;i<100;i++){
    const s=begin(i,i%5)
    resolve(s,'torpedo')
    assert.equal(s.battle.pending,true)
    assert.equal(s.battle.ammo,5)
    assert.equal(s.speed,0)
    assert.equal(s.hull,100)
  }
})
test('a pending decision survives storage, including the seeded rival response',()=>{
  const s=begin()
  resolve(s,'torpedo')
  const storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  assert(savePatrol(s,storage))
  const restored=loadPatrol(storage).state
  assert.deepEqual(s,restored)
  resolve(restored,'commit')
  resolve(s,'commit')
  assert.deepEqual(s,restored)
  s.battle.c.front[0]=9
  assert.equal(savePatrol(s,storage),false)
})
test('changing orders trades the pending attack for crew protection',()=>{
  const s=begin()
  resolve(s,'torpedo')
  s.battle.intent='strike'
  const other=structuredClone(s)
  resolve(s,'brace')
  resolve(other,'commit')
  assert.equal(s.hull,100)
  assert.equal(other.hull,72)
  assert.equal(s.battle.strength-other.battle.strength,2)
  assert.equal(s.battle.ammo,other.battle.ammo)
  assert(!s.battle.pending)
})
test('failure to enter the sector forfeits the patrol but leaves campaign playable',()=>{
  const s=sortie(newFront(),2)
  order(s,'speed',0)
  while(!s.result)step(s)
  assert.equal(s.result,'loss')
  const next=advance(s.battle.c,2,{win:false,hull:s.hull,repairs:2,ammo:6})
  assert.equal(next.turn,2)
})
test('repairs tie up the crew and forfeit a pending decision',()=>{
  const s=begin()
  resolve(s,'torpedo')
  const before=s.battle.strength
  s.hull=55
  s.battle.intent='guard'
  order(s,'repair')
  assert(s.battle.crewBusy)
  resolve(s,'commit')
  assert.equal(s.hull,80)
  assert.equal(s.battle.strength,before)
  assert(!s.battle.crewBusy&&!s.battle.pending)
})
test('match point spends the last focus and blocks the rival gain',()=>{
  const s=begin()
  s.battle.theirs=2
  resolve(s,'torpedo')
  assert.equal(s.battle.focus,0)
  assert.equal(s.result,null)
  s.battle.intent='guard'
  const before=s.battle.strength
  resolve(s,'commit')
  assert.equal(s.battle.strength,before)
})
