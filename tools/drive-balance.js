import {sortie,order,step} from '../sim.js'
import {newTheatre,nextDay} from '../breakwater.js'
import {savePatrol,loadPatrol} from '../save.js'
import {isDeepStrictEqual} from 'node:util'

const policies=[16,20,24,28,'28to16','cycle']
const results=new Map()
function check(s,stats){
 const map=new Map()
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 stats.samples++
 if(!savePatrol(s,storage)||!isDeepStrictEqual(s,loadPatrol(storage).state)){
   stats.errors++
   if(stats.errors===1)console.log('First save issue',stats.policy,s.battle.c.seed,s.battle.c.region,s.battle.index,s.time,s.battle.drive)
 }
}
function play(seed,region,policy,stats){
 let c=newTheatre(seed,region)
 for(const job of [0,2,1]){
   const s=sortie(c,job)
   let reduced=false,prevTrips=0
   order(s,'speed',typeof policy==='string'?28:policy)
   order(s,'guide')
   while(!s.result){
     const {heat,cooldown,trips}=s.battle.drive
     if(policy==='cycle'&&reduced&&heat===0){order(s,'speed',28);reduced=false}
     const cut=typeof policy==='string'&&!reduced&&heat>=55
     if(cut){
        order(s,'speed',16)
        reduced=true
        stats.cuts++
     }
     if(!s.battle.secured)order(s,'fire')
     if(s.time%45===0||trips!==prevTrips||cut||cooldown===1||s.battle.plan.seconds===5)check(s,stats)
     prevTrips=trips
     step(s)
   }
   stats.sorties++
   stats.trips+=s.battle.drive.trips
   stats.withTrips+=+(s.battle.drive.trips>0)
   c=nextDay(c,s)
   if(s.result!=='win'||c.result)break
   c=nextDay(c,null)
 }
 return c.result==='win'
}
const start=Number(process.env.START||101)
const table=[]
for(const policy of policies){
 const stats={policy,wins:0,sorties:0,trips:0,withTrips:0,cuts:0,samples:0,errors:0}
 const outcome=new Map()
 for(let region=0;region<4;region++)for(let seed=start;seed<start+24;seed++){
   const won=play(seed,region,policy,stats)
   stats.wins+=+won
   outcome.set(region+'/'+seed,won)
 }
 results.set(policy,outcome)
 table.push(stats)
}
console.table(table)
const comparisons=[]
for(let i=0;i<policies.length;i++)for(const b of policies.slice(i+1)){
 const a=policies[i],won=[],lost=[]
 for(const [id,ok] of results.get(a)){
   const other=results.get(b).get(id)
   if(ok&&!other)lost.push(id)
   if(!ok&&other)won.push(id)
 }
 comparisons.push({from:a,to:b,gains:won.length,regressions:lost.length,examples:lost.slice(0,5).join(' ')})
}
console.table(comparisons)
if(table.some(t=>t.errors))process.exitCode=1
