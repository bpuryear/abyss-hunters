import {sortie,order,step} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {full} from '../integrity.js'
import assert from 'node:assert/strict'
function run(seed,policy,support){
 const s=prepareCrossing(sortie(newTheatre(seed,2),0))
 const b=s.battle
 order(s,'guide')
 let longest=0,inside=0,accepted=false,secured=false
 while(!s.result){
  if(s.time===75&&policy.startsWith('patch'))assert(order(s,'patch'))
  if(s.time===159){
   if(policy.endsWith('pump')&&!policy.includes('late'))assert(order(s,'pump'))
   if(policy.includes('repair'))order(s,'repair')
   if(support>=0)accepted=order(s,'support',support)
  }
  if(s.time===219&&policy.includes('repair'))order(s,'speed',16)
  if(s.time===262&&policy==='patch-delay')assert(order(s,'pump'))
  if(s.time===243&&policy.includes('late'))assert(order(s,'pump'))
  step(s)
  if(b.secured)secured=true
  if(!s.result&&Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)inside++
  else inside=0
  longest=Math.max(longest,inside)
 }
 return {won:s.result==='win',secured,accepted,arrived:longest>=s.goal.hold,afloat:s.time===s.deadline&&s.hull>0&&b.own.water<full,reason:s.reason}
}
for(const policy of ['guide','pump','patch','patch-pump','patch-repair','patch-repair-late-pump','patch-delay']){
 const group=Array.from({length:128},(_,i)=>[-1,0,1,2].map(j=>run(i+Number(process.argv[2]??1987),policy,j)))
 for(let j=0;j<4;j++){
  const sum=f=>group.reduce((n,row)=>n+Number(f(row[j],row[0])),0)
  console.log(policy,['none','workshop','quarters','stores'][j],'accepted',sum(r=>r.accepted),'won',sum(r=>r.won),'secured',sum(r=>r.secured),'12sInside',sum(r=>r.arrived),'afloat',sum(r=>r.afloat),'both',sum(r=>r.arrived&&r.afloat),'gains',sum((r,b)=>r.afloat&&!b.afloat),'regressions',sum((r,b)=>b.afloat&&!r.afloat))
 }
}
