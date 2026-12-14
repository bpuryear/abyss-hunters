import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,order,step} from './sim.js'
import {newTheatre,nextDay,validFleet} from './breakwater.js'
import {savePatrol,loadPatrol} from './save.js'

const run=(s,end)=>{while(!s.result&&s.time<end)step(s)}
const memory=()=>{const entries=new Map();return {getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)}}
test('a different watch selection leaves a committed event intact after reload',()=>{
 const s=sortie(newTheatre(),0)
 assert(order(s,'fire'))
 s.battle.selected='C06'
 const store=memory()
 assert(savePatrol(s,store))
 const copy=loadPatrol(store).state
 assert.deepEqual(copy,s)
 run(copy,18)
 assert.equal(copy.contacts[0].loss,1)
 assert.equal(copy.contacts[3].loss,0)
 copy.battle.selected='missing'
 assert(!savePatrol(copy,store))
})
test('alternate assignments and a partial return survive a manual save',()=>{
 let c=newTheatre()
 for(const i of [0,1,2]){
   const s=sortie(c,i)
   order(s,'guide')
   let saved=false
   while(!s.result){
     if(!s.battle.secured)order(s,'fire')
     step(s)
     if(s.battle.plan.seconds===5){
       const store=memory()
       assert(savePatrol(s,store))
       assert.deepEqual(loadPatrol(store).state,s)
       saved=true
     }
   }
   assert(saved)
   assert.equal(s.result,'win')
   c=nextDay(c,s)
   assert(validFleet(c))
   assert.deepEqual(c.systems,s.battle.own)
   if(i<2)c=nextDay(c,null)
 }
 assert.equal(c.result,'win')
 assert.deepEqual(c.journal.map(e=>e.job),[0,-1,1,-1,2])
})
test('escort loss persists and Kelda controls refit recovery',()=>{
 const s=sortie(newTheatre(),0)
 s.battle.selected='C06'
 order(s,'fire');run(s,18);order(s,'fire');run(s,36)
 assert.equal(s.contacts[3].loss,2)
 s.battle.selected='C05'
 order(s,'fire');run(s,54)
 const c=nextDay(s.battle.c,s)
 assert.deepEqual(c.fleet,[0,1,0,2])
 assert.deepEqual(nextDay(c,null).fleet,[0,0,0,2])
 c.fleet=[1,2,0,2]
 assert.deepEqual(nextDay(c,null).fleet,[1,2,0,2])
 assert(!sortie(c,0).contacts.some(v=>v.id==='C06'))
})
test('insufficient days end the campaign and Skeld extends the clock',()=>{
 let c=newTheatre()
 const normal=sortie(c,1).deadline
 c.fleet[2]=2
 assert.equal(sortie(c,1).deadline,normal+60)
 c=newTheatre()
 for(let i=0;i<3;i++)c=nextDay(c,null)
 assert.equal(c.result,'loss')
 assert(validFleet(c))
})
