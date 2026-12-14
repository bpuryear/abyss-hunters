// Run from project root. Camera test covers poses and public labels, not UI focus.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const load=name=>import(resolve(name+'.js'))
const {startEncounter}=await load('planner')
const {step,order}=await load('sim')
const {assignWatch,respond,crewReadout}=await load('combat-watch')
const {decodeBattle,encodeBattle}=await load('single-check')
const {publicFrame,exteriorPose}=await load('playback')
const {subjectName}=await load('theatre-ui')
const matrix=new Map()
let checks=0,active=0
let random=9137
const next=()=>random=(Math.imul(random,1664525)+1013904223)>>>0
const seeds=[1987,...Array.from({length:32},next)]
for(const seed of seeds){
 const s=startEncounter(seed,false,0,true,'ocean')
 const journal=[[0,'ocean',0],[0,'watch','patch'],[0,'guide',null]]
 assignWatch(s,'patch')
 order(s,'guide')
 const {delay,service}=s.battle.convoy
 const breach=s.battle.enemyAt
 const times=new Set([delay+Math.floor(service*.65),delay+service+25,breach+8])
 let previous
 while(s.time<Math.max(...times)){
   previous=publicFrame(s)
   step(s)
   respond(s)
   assert.ok(!s.result)
   if(s.time===breach){
     const index=next()%3
     assert.ok(order(s,'support',index))
     journal.push([s.time,'support',index])
   }
   if(!times.has(s.time))continue
   const checkpoint=decodeBattle(encodeBattle(s,journal))
   const restored=checkpoint.state
   assert.deepEqual(restored,s)
   assert.deepEqual(checkpoint.previousPose,previous)
   assert.equal(crewReadout(s),crewReadout(restored))
   if(s.battle.patch?.remaining&&s.battle.support.active>=0)active++
   for(const fraction of [0,.5,1]){
     const before=exteriorPose(previous,s,fraction)
     const after=exteriorPose(checkpoint.previousPose,restored,fraction)
     assert.deepEqual(after.battle.convoy,before.battle.convoy)
     for(const v of after.battle.convoy.members)assert.equal(subjectName(after,v.id),v.name)
   }
   const jobs=s.battle.convoy.members.map(v=>v.job).join(' / ')
   matrix.set(jobs,1+(matrix.get(jobs)||0))
   if(seed===1987)console.log({seed,time:s.time,jobs,watch:s.battle.watchJob,main:crewReadout(s),support:s.battle.support.active})
   const original=structuredClone(s)
   for(let i=0;i<65;i++){
     for(const a of [original,restored]){step(a);respond(a)}
   }
   assert.deepEqual(restored,original)
   checks++
 }
}
console.log({seeds:seeds.length,checks,active,jobs:Object.fromEntries(matrix)})
