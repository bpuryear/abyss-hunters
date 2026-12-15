// Run node tools/branches79.mjs > /tmp/branches79.json from the project root.
// Default Outer, Standard. Only branch once, then restore the previous speed when repair ends.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const load=name=>import(pathToFileURL(resolve(name+'.js')).href)
const {startEncounter}=await load('planner')
const {order,step,forecast}=await load('sim')
const {bergenNear}=await load('traffic')
const {inside}=await load('battle')
const {waterReadout}=await load('integrity')
function snapshot(s){
 const m=s.battle.own,eta=forecast(s).arrival
 return {time:s.time,water:m.water,trend:waterReadout(m,s.repairing,s.battle.pumping).trend,
 speed:s.speed,target:s.targetSpeed,kits:s.repairs,entryEta:eta==null?null:s.time+eta}
}
function run(s,choice){
 const speed=s.targetSpeed,start=s.time,points=[]
 if(choice==='pump')assert.ok(order(s,'pump'))
 if(choice==='repair'){order(s,'repair');assert.equal(s.repairing,60)}
 points.push(snapshot(s))
 let entered=null,zero=null,peak=s.battle.own.water
 while(!s.result&&s.time<s.deadline){
   step(s)
   if(inside(s))entered??=s.time
   if(!s.battle.own.water)zero??=s.time
   peak=Math.max(peak,s.battle.own.water)
   if(!s.result&&s.time===start+60){
     if(choice==='repair'){assert.equal(s.repairing,0);order(s,'speed',speed)}
     points.push(snapshot(s))
   }
 }
 return {choice,points,entered,zero,peak,end:s.time,result:s.result,reason:s.reason,finalWater:s.battle.own.water}
}
const rows=(process.argv.length>2?process.argv.slice(2).map(Number):[163,145]).map(seed=>{
 const s=startEncounter(seed,true,0,true,'crossing')
 while(!s.result&&!bergenNear(s))step(s)
 assert.ok(!s.result&&bergenNear(s))
 return {seed,start:snapshot(s),branches:['keep','pump','repair'].map(choice=>run(structuredClone(s),choice))}
})
console.log(JSON.stringify(rows,null,2))
