// Sensitivity of immediate divert wins to five seconds of continued sailing.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {drawDeparture} from '../ocean-choice.js'
import {recalled} from '../patrol-duty.js'
import {select,staffed} from './north123.mjs'
function delayed(row){
  const s=startEncounter(row.seed,false,0,true,'ocean112','auto')
  const lane=staffed(s)
  select(s,lane)
  while(s.time<60)step(s)
  if(!recalled(s))order(s,'speed',0)
  while(s.time<180)step(s)
  select(s,lane)
  while(s.time<row.follow.switched+5&&!s.result)step(s)
  assert.equal(s.battle.transfer.time,row.follow.switched)
  select(s,staffed(s))
  while(!s.result&&s.time<s.deadline)step(s)
  return {seed:row.seed,immediate:row.follow.time,delayed:s.time,result:s.result}
}
const report={}
for(const file of ['sample','holdout']){
  const {pairs,trials,scores}=JSON.parse(readFileSync('docs/evidence/core137/'+file+'.json'))
  const ids=new Set(pairs.map(([a,b])=>{
    const draws=[a/3,b/3]
    return drawDeparture(true,null,()=>draws.shift())
  }))
  const decisions=trials.filter(r=>ids.has(r.seed)&&r.follow.switched!==null&&r.follow.result==='win'&&r[r.initial].result==='loss')
  assert.equal(decisions.length,scores.busy.transfers.divert)
  report[file]=decisions.map(delayed)
}
console.log(JSON.stringify(report,null,2))
