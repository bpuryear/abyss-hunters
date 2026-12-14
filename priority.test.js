import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newFront} from './front.js'
import {order,sortie,step,forecast} from './sim.js'
import {savePatrol,loadPatrol} from './save.js'

function sula(){
  const s=sortie(newFront(1987),1)
  for(let i=0;i<160;i++)step(s)
  assert.equal(s.battle.own.trim,1)
  assert.equal(s.battle.own.drive,1)
  return s
}
test('Sula priority changes the restored function and survives saving mid-job',()=>{
  for(const bay of [undefined,0,2]){
    const s=sula()
    if(bay!==undefined)order(s,'priority',bay)
    order(s,'repair')
    order(s,'priority',bay===2?0:2)
    assert.equal(s.battle.priority,bay)
    for(let i=0;i<20;i++)step(s)
    const storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
    assert(savePatrol(s,storage))
    const restored=loadPatrol(storage).state
    const before=structuredClone(s)
    forecast(s)
    assert.deepEqual(s,before)
    for(let i=0;i<40;i++){step(s);step(restored)}
    assert.deepEqual(restored,s)
    assert.equal(s.battle.own.trim,bay===2?0:1)
    assert.equal(s.battle.own.drive,bay===2?1:0)
    assert.equal(s.battle.priority,undefined)
    assert.equal(s.repairs,1)
  }
})
test('intact and unknown bays cannot enter a crew assignment or checkpoint',()=>{
  const s=sula()
  for(const invalid of [1,3,0.5,'0',null,{},-2]){
    order(s,'priority',invalid)
    assert.equal(s.battle.priority,undefined)
    const storage={getItem(){},setItem(k,v){this[k]=v}}
    assert(!savePatrol({...s,battle:{...s.battle,priority:invalid}},storage))
  }
  order(s,'priority',2)
  order(s,'priority',-1)
  assert.equal(s.battle.priority,undefined)
})

test('crew preview distinguishes stabilization from restoration',async()=>{
  const {repairPlan,integrity,breach,tickIntegrity}=await import('./integrity.js')
  const m=integrity()
  assert.equal(repairPlan(m),null)
  breach(m,.4);breach(m,.4)
  assert.equal(repairPlan(m).effect,'stabilize only')
  for(let i=0;i<60;i++)tickIntegrity(m,true)
  assert.equal(repairPlan(m).effect,'restore normal turns')
})
