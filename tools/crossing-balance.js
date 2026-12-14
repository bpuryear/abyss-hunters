import {order,sortie,step} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
function run(seed,policy){
 const s=sortie(newTheatre(seed,2),0)
 if(policy!=='old')prepareCrossing(s)
 order(s,policy==='alternate'?'divert':'guide')
 let switched=false
 while(!s.result){
   if(!s.battle.secured)order(s,'fire')
   if(policy==='react'&&!switched&&s.battle.sweep?.lane==='main'){
     order(s,'divert')
     switched=true
   }
   step(s)
 }
 return {win:s.result==='win',time:s.time,pass:s.battle.sweep}
}
const policies=['old','main','alternate','react']
for(const p of policies)console.log('1987',p,run(1987,p))
const first=+(process.env.START??1)
const rows=Array.from({length:128},(_,i)=>Object.fromEntries(policies.map(p=>[p,run(first+i,p)])))
console.log('Seeds',first,'to',first+127)
console.table(policies.map(p=>({
 policy:p,wins:rows.filter(r=>r[p].win).length,
 gainedVsMain:rows.filter(r=>r[p].win&&!r.main.win).length,
 lostVsMain:rows.filter(r=>!r[p].win&&r.main.win).length,
 fasterVsMain:rows.filter(r=>r[p].win&&r.main.win&&r[p].time<r.main.time).length
})))
console.log('Main passes',rows.filter(r=>r.main.pass?.lane==='main').length,'held',rows.filter(r=>r.main.pass?.holding).length)
