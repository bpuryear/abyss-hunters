import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newFront} from './front.js'
import {sortie,order,step} from './sim.js'
import {plan,progress} from './sector.js'
import {advanceRace,newRace} from './rival.js'
import {savePatrol,loadPatrol} from './save.js'
const db=()=>({getItem(k){return this[k]},setItem(k,v){this[k]=v}})
test('relay depth includes both boundaries and leaving it resets only the active watch',()=>{
  const s=sortie(newFront(),4)
  const p=s.battle.plan
  Object.assign(s,{x:s.goal.x,y:s.goal.y,depth:33})
  for(let i=0;i<19;i++)progress(s)
  s.depth=43
  assert.equal(progress(s),'next')
  Object.assign(s,{x:s.goal.x,y:s.goal.y,depth:s.goal.level})
  for(let i=0;i<19;i++)progress(s)
  assert.equal(p.seconds,19)
  s.depth=s.goal.level+6
  assert.equal(progress(s),null)
  assert.equal(p.seconds,0)
  assert.equal(s.progress,.5)
})
test('rival with locked depth waits before the final hold, then resumes',()=>{
  const race=newRace(9),stops=plan(newFront(),4).stops
  race.leg=1
  const v={x:stops[1].x,y:stops[1].y,depth:38,speed:5,heading:0}
  for(let t=0;t<100;t++)advanceRace(race,stops,v,{depthLocked:true})
  assert.equal(race.seconds,0)
  assert.equal(v.depth,38)
  for(let t=0;t<100;t++)if(advanceRace(race,stops,v)==='win')return
  assert.fail('No completion after release')
})
test('guided depth is a one-time order and a manual change is respected',()=>{
  const s=sortie(newFront(),2)
  order(s,'depth',100);order(s,'guide')
  assert.equal(s.targetDepth,38)
  order(s,'depth',27)
  step(s)
  assert.equal(s.targetDepth,27)
  assert(s.battle.guided)
})
test('the same two-compartment emergency has two different endings',()=>{
  const s=sortie(newFront(13),4)
  while(s.time<149){
    if(!s.battle.guided&&!s.battle.plan.seconds)order(s,'guide')
    step(s)
  }
  const storage=db()
  assert(savePatrol(s,storage))
  for(const priority of [-1,2]){
    const branch=loadPatrol(storage).state
    order(branch,'priority',priority);order(branch,'repair')
    while(!branch.result){
      if(branch.time===209)order(branch,'speed',16)
      step(branch)
    }
    assert.equal(branch.result,priority===2?'win':'loss')
  }
})
test('v2 relays retain their unrestricted depth and v3 rejects altered ranges',()=>{
  const s=sortie(newFront(8),2)
  const storage=db()
  s.goal.level=90
  assert(!savePatrol(s,storage))
  s.battle.plan=plan(s.battle.c,2,2)
  s.battle.version=2
  s.goal={...s.battle.plan.stops[0]}
  assert(savePatrol(s,storage))
  const copy=loadPatrol(storage).state
  order(copy,'depth',21);order(copy,'guide')
  assert.equal(copy.targetDepth,21)
})
