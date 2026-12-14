import {newTheatre,nextDay} from '../breakwater.js'
import {sortie,order,step} from '../sim.js'
import {seaState} from '../weather.js'
import assert from 'node:assert/strict'
const routes=['123','132','213','231','312','321']
const rank={Calm:0,Settled:1,Gale:2}
function play(seed,region,route,mask=0){
 let c=newTheatre(seed,region)
 let track=''
 for(let leg=0;leg<3;leg++){
   const remaining=[0,1,2].filter(i=>c.fleet[i]!==2)
   const preference=i=>{
     const mark=rank[seaState(c,i)]
     assert.ok(Number.isInteger(mark))
     return mark
   }
   const job=route?Number(route[leg])-1:remaining.sort((a,b)=>preference(a)-preference(b)||a-b)[0]
   track+=String(job+1)
   const s=sortie(c,job)
   if(process.env.HELM)order(s,'speed',Number(process.env.HELM))
   order(s,(mask&(1<<leg))?'divert':'guide')
   while(!s.result){
     if(!s.battle.secured)order(s,'fire')
     step(s)
   }
   c=nextDay(c,s)
   if(s.result!=='win'||c.result)break
   c=nextDay(c,null)
 }
 return {won:c.result==='win',track}
}
const regions=[]
for(let region=0;region<4;region++){
 const row={region,pairs:0,fixed:0,weather:0,fixedOnly:0,weatherOnly:0,noOrder:0,allOrders:0,rescuedViaDetour:0,stillUnwon:0}
 for(const r of routes)row[r]=0
 for(let seed=101;seed<=124;seed++){
   const winners=routes.filter(r=>play(seed,region,r).won)
   const fixed=winners.includes('132'),calm=play(seed,region)
   if(calm.won)assert.ok(winners.includes(calm.track))
   row.pairs++
   row.fixed+=+fixed
   row.weather+=+calm.won
   row.fixedOnly+=+(fixed&&!calm.won)
   row.weatherOnly+=+(calm.won&&!fixed)
   row.noOrder+=+(winners.length===0)
   if(!winners.length){
     let any=false
     for(let mask=1;mask<=7;mask++){
       if(routes.some(route=>play(seed,region,route,mask).won)){any=true;break}
     }
     if(any){row.rescuedViaDetour++;console.log('Detour win',region,seed)}
     else {row.stillUnwon++;console.log('Unwon across all 48 combinations',region,seed)}
   }
   row.allOrders+=+(winners.length===6)
   for(const path of winners)row[path]++
 }
 regions.push(row)
}
const total={region:'All'}
for(const key of Object.keys(regions[0]))if(key!=='region')total[key]=regions.reduce((sum,row)=>sum+row[key],0)
console.table([...regions,total])
