// The player reads only the dispatch issued at one minute. No seed lookup.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {dutyEvent} from '../patrol-duty.js'

const policies=['straight','wait','respond']
function run(seed,policy){
  const s=startEncounter(seed,true,0,true,'sealed','auto')
  let message,distance
  if(policy==='wait')order(s,'speed',0)
  while(!s.result){
    step(s)
    if(s.time===60){
      message=dutyEvent(s)
      assert.match(message,/Recall|Relief/)
      if(policy==='respond'&&message.startsWith('Relief'))order(s,'speed',0)
    }
    if(s.time===180){
      const d=s.battle.duty
      distance=Math.ceil(Math.hypot(s.x-d.x,s.y-d.y))
      if(!s.result&&s.targetSpeed===0)order(s,'speed',16)
    }
  }
  return {message,distance,check:s.battle.secured===180,won:s.result==='win',time:s.time}
}
const rows=Array.from({length:96},(_,i)=>{
  const seed=i+1
  const results=Object.fromEntries(policies.map(k=>[k,run(seed,k)]))
  assert.equal(new Set(policies.map(k=>results[k].message)).size,1)
  return {seed,...results}
})
const totals=policies.map(policy=>({policy,check:rows.filter(r=>r[policy].check).length,won:rows.filter(r=>r[policy].won).length}))
console.log(JSON.stringify({recalls:rows.filter(r=>r.straight.message.startsWith('Recall')).length,totals,rows},null,2))
