import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,step,order} from './sim.js'
import {newTheatre,nextDay,assemble} from './breakwater.js'
import {blocked} from './traffic.js'
import {savePatrol,loadPatrol} from './save.js'

const start=()=>sortie(newTheatre(1944,1),1)
const storage=()=>({getItem(k){return this[k]},setItem(k,v){this[k]=v}})
test('all twenty transit entries cycle into play and remain observation only',()=>{
 for(let region=0;region<4;region++){
   const ids=new Set()
   for(let seed=1;seed<=5;seed++){
     const s=sortie(newTheatre(seed,region),0)
     const ship=s.contacts.at(-1)
     ids.add(ship.id)
     s.battle.selected=ship.id
     const before=structuredClone(s)
     assert.equal(order(s,'fire'),false)
     assert.deepEqual(s,before)
   }
   assert.equal(ids.size,5)
 }
})
test('crossing cancels partial hold, reopens on time and leaves the fleet unchanged',()=>{
 const s=start(),b=s.battle,t=b.traffic
 // Hold objective progress fixed to isolate traffic timing.
 b.enemyAt=550
 b.secured=1
 s.contacts[1].loss=2
 s.speed=s.targetSpeed=0
 s.x=s.goal.x;s.y=s.goal.y
 s.time=t.closes-2
 step(s)
 assert.equal(b.plan.seconds,1)
 step(s)
 assert(blocked(s))
 assert.equal(b.plan.seconds,0)
 while(s.time<t.opens-1)step(s)
 assert(blocked(s))
 step(s)
 assert.equal(b.plan.seconds,1)
 while(!s.result)step(s)
 assert.equal(s.result,'win')
 const c=nextDay(b.c,s)
 assert.deepEqual(c.fleet,[0,2,0,0])
 assert.equal(c.journal[0].detour,false)
})
test('alternate selection persists, rejects altered schedules and restores main',()=>{
 const s=start(),store=storage(),main={...s.goal}
 assert(order(s,'divert'))
 assert(s.battle.guided)
 assert.notDeepEqual(s.goal,main)
 step(s)
 assert(savePatrol(s,store))
 const copy=loadPatrol(store).state
 assert.deepEqual(copy,s)
 assert(order(copy,'divert'))
 assert.deepEqual(copy.goal,main)
 copy.battle.traffic.opens++
 assert(!savePatrol(copy,store))
 copy.battle.traffic.opens--
 copy.contacts.at(-1).x+=8
 assert(!savePatrol(copy,store))
})
test('earlier period saves finish under their original rules',()=>{
 const s=start(),store=storage()
 delete s.battle.traffic
 assemble(s,true)
 assert.equal(s.battle.version,4)
 assert(savePatrol(s,store))
 assert.deepEqual(loadPatrol(store).state,s)
})
test('lost boat report never recommends returning to finish the job',()=>{
 const s=start()
 s.hull=0
 s.result='loss'
 const c=nextDay(s.battle.c,s)
 assert.equal(c.result,'loss')
 assert.match(c.report,/Sable was lost/)
})
