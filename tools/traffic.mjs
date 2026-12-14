import {newTheatre} from '../breakwater.js'
import {sortie,step,order} from '../sim.js'
import {savePatrol,loadPatrol} from '../save.js'
import {isDeepStrictEqual as equal} from 'node:util'
const stats={both:0,primaryOnly:0,detourOnly:0,neither:0}
const saves={ok:0,failed:0,ignoredOrder:0,failExample:null}
const reasons={}
function run(initial,branch){
 const s=structuredClone(initial)
 const original=structuredClone(s.goal)
 order(s,branch)
 if((branch==='divert'&&equal(original,s.goal))||!s.battle.guided)saves.ignoredOrder++
 const t=s.battle.traffic
 if(!t)throw Error('Traffic missing')
 let captured=false
 const times=new Set([0,70,t.opens-1,t.opens,t.closes-1,t.closes])
 while(!s.result){
   if(!s.battle.secured)order(s,'fire')
   if(times.has(s.time)||(!captured&&s.battle.plan.seconds>0)){
     if(s.battle.plan.seconds>0)captured=true
     const entries=new Map()
     const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)}
     if(savePatrol(s,storage)&&equal(s,loadPatrol(storage).state))saves.ok++
     else {
       saves.failed++
       saves.failExample??={region:s.battle.c.region,index:s.battle.index,seed:s.battle.c.seed,time:s.time,branch}
     }
   }
   step(s)
   if(s.time>s.deadline+1)throw Error('Overrun')
 }
 if(s.result!=='win')reasons[s.reason]=(reasons[s.reason]??0)+1
 return {won:s.result==='win',time:s.time}
}
const groups=[]
for(let region=0;region<4;region++)for(let index=0;index<3;index++){
 const group={region,index,primaryWins:0,detourWins:0,both:0,secondsSaved:0}
 for(let seed=1;seed<=12;seed++){
   const start=sortie(newTheatre(seed,region),index)
   const a=run(start,'guide'),b=run(start,'divert')
   group.primaryWins+=+a.won;group.detourWins+=+b.won
   if(a.won&&b.won){group.both++;group.secondsSaved+=a.time-b.time}
   stats[a.won?b.won?'both':'primaryOnly':b.won?'detourOnly':'neither']++
 }
 groups.push(group)
}
console.table(groups)
console.log({stats,saves,reasons})
