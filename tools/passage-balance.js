// Controlled comparison of withdrawal choices. Same crew and day costs in all arms.
import {newTheatre,nextDay} from '../breakwater.js'
import {sortie,step,order} from '../sim.js'
import {regions} from '../regions.js'
const paths=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
function play(seed,region,path,choice){
 let c=newTheatre(seed,region)
 for(const i of path){
   const s=sortie(c,i)
   const t=s.battle.traffic
   const divert=choice==='alternate'||choice==='late crossing'&&t.opens>s.deadline-30
   order(s,divert?'divert':'guide')
   while(!s.result){
     if(!s.battle.secured)order(s,'fire')
     step(s)
   }
   c=nextDay(c,s)
   if(s.result!=='win'||c.result)break
   c=nextDay(c,null)
 }
 return c.result==='win'
}
for(const [region,r] of regions.entries()){
 const rows=[]
 for(const choice of ['main','alternate','late crossing']){
   const counts=paths.map(path=>Array.from({length:24},(_,i)=>play(i+1,region,path,choice)).filter(Boolean).length)
   rows.push({choice,defaultSeedOrders:paths.filter(path=>play(r.year,region,path,choice)).length,wins:counts.reduce((a,b)=>a+b,0),outOf:144,orders:counts.join(' ')})
 }
 console.log(r.year,r.name)
 console.table(rows)
}
