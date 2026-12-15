import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {supportState} from '../support.js'
import {filingIssue} from '../cargo.js'

const seeds=JSON.parse(readFileSync(new URL('../docs/evidence/core151/holdout.json',import.meta.url))).rows.map(r=>r.seed)
// Test the first decision only. The player sees water, cargo state and port
// priority, never future ferry outcomes. No orders after resolution.
function run(seed,mode){
  const s=startEncounter(seed,false,2,true,'kelda151','auto')
  const b=s.battle,c=b.cargo
  let spent=null,decision=null
  while(!s.result&&!['Delivered','Diverted'].includes(c.state)){
    if(!decision&&b.own.water>0&&supportState(s,2).available){
      decision=[s.time,c.state,c.priority]
      if(mode==='spend'||(mode==='watch'&&c.state!=='Waiting')){
        assert.ok(order(s,'support',2))
        spent=s.time
      }
    }
    step(s)
  }
  assert.ok(!s.result)
  return {decision,spent,cargo:c.state,time:s.time,file:!filingIssue(s),water:b.own.water}
}
const rows=seeds.map(seed=>{
  const reserve=run(seed,'reserve'),watch=run(seed,'watch'),spend=run(seed,'spend')
  for(const r of [watch,spend]){
    assert.deepEqual(r.decision,reserve.decision)
    assert.equal(r.time,reserve.time)
    assert.equal(r.cargo,reserve.cargo)
  }
  return {seed,reserve,watch,spend}
})
const summary={}
for(const mode of ['reserve','watch','spend']){
  const a=rows.map(r=>r[mode])
  summary[mode]={decisions:a.filter(r=>r.decision).length,assigned:a.filter(r=>r.spent).length,eligible:a.filter(r=>r.file).length,lessWater:rows.filter(r=>r[mode].water<r.reserve.water).length}
}
console.log(JSON.stringify({summary,rows}))
