// Replay the same unresolved two-bay emergency under each crew order.
import {newFront} from '../front.js'
import {sortie,order,step} from '../sim.js'
import {openBay,repairPlan} from '../integrity.js'
const seeds=Number(process.argv[2]||64)
function sail(s){
  if(!s.repairing&&!s.battle.plan.seconds){
    if(!s.battle.guided)order(s,'guide')
    if(!s.targetSpeed)order(s,'speed',16)
  }
  step(s)
}
const stats={seeds,patrols:0,choices:0,differentResults:0,differentEndTime:0,crewWins:0,otherWins:0,crewOnly:0,otherOnly:0}
const examples=[]
for(let seed=1;seed<=seeds;seed++){
 for(let i=0;i<5;i++){
   const s=sortie(newFront(seed),i)
   stats.patrols++
   const open=()=>[0,1,2].filter(n=>openBay(s.battle.own,n))
   while(!s.result&&open().length<2)sail(s)
   if(s.result)continue
   stats.choices++
   const auto=repairPlan(s.battle.own).key
   const alternate=open().find(i=>repairPlan(s.battle.own,i).key!==auto)
   const branches=[undefined,alternate].map(bay=>{
     const copy=structuredClone(s)
     const repair=repairPlan(copy.battle.own,bay).name
     if(bay!==undefined)order(copy,'priority',bay)
     order(copy,'repair')
     while(!copy.result)sail(copy)
     return {repair,win:copy.result==='win',end:copy.time}
   })
   const [crew,other]=branches
   stats.crewWins+=+crew.win
   stats.otherWins+=+other.win
   if(crew.end!==other.end)stats.differentEndTime++
   if(crew.win!==other.win){
     stats.differentResults++
     stats[crew.win?'crewOnly':'otherOnly']++
     if(examples.filter(x=>x.crew.win===crew.win).length<3)examples.push({seed,sector:i,second:s.time,crew,other})
   }
 }
}
console.log(JSON.stringify({stats,examples},null,2))
