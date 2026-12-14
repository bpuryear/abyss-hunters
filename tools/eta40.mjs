import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const {order,forecast,step}=await import(resolve('sim.js'))
const {startEncounter}=await import(resolve('planner.js'))
const {blocked,transitConflict}=await import(resolve('traffic.js'))
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const stats=a=>{a.sort((a,b)=>a-b);return [a[0],a[127],a.at(-1)]}
for(const outer of [false,true]){
const runs=[]
for(let seed=1;seed<=256;seed++){
 const s=startEncounter(seed,outer,0,true,'ocean')
 const b=s.battle,t=b.traffic,v=s.contacts.find(v=>v.role==='Traffic')
 b.enemyAt=s.deadline+1
 if(!b.guided)order(s,'guide')
 const projected=forecast(s)
 const predicted=transitConflict(s,projected.arrival)
 let arrival,clear,inside=0,min=Infinity,near,enteredBlocked,holdInterrupted=false,trial=0
 // Ignore objective, only check sailing and 12 consecutive seconds in clear passage.
 while(!s.result){
  step(s)
  if(d(s,v)<min){min=d(s,v);near=s.time}
  if(d(s,s.goal)<=s.goal.radius){
   if(!arrival){arrival=s.time;enteredBlocked=blocked(s)}
   if(clear)continue
   if(blocked(s)){if(inside)holdInterrupted=true;inside=0}
   else if(++inside===s.goal.hold)clear=s.time
  }else{inside=0;if(arrival)trial++}
 }
 assert.equal(projected.arrival,arrival)
 assert.ok(clear)
 assert.equal(predicted,enteredBlocked?'Transit at entry':holdInterrupted?'Transit during hold':undefined)
 runs.push({seed,arrival,clear,min,near,err:Math.abs(projected.arrival-arrival),warning:!!projected.warning,wait:clear-arrival+1-s.goal.hold,enteredBlocked,holdInterrupted,trial,closes:t.closes,opens:t.opens})
}
const series=k=>stats(runs.map(x=>x[k]))
const count=k=>runs.filter(x=>x[k]).length
console.log("first late closure",runs.find(x=>x.holdInterrupted));console.log({outer,n:runs.length,arrival:series('arrival'),clear:series('clear'),error:series('err'),wait:series('wait'),min:series('min'),missing:runs.filter(x=>!Number.isFinite(x.err)||!x.clear).length,warning:count('warning'),enteredBlocked:count('enteredBlocked'),interrupted:count('holdInterrupted'),departed:count('trial'),nearest:runs.sort((a,b)=>a.min-b.min)[0]})
}
