import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {supportState} from '../support.js'
import {filingIssue} from '../cargo.js'
import {play} from './return-crew.mjs'

// Branch on the first available crew choice. Policies can only use the
// queue notice, published timetable and current clock. Never inspect the seed.
function departure(seed){
  const s=startEncounter(seed,false,2,true,'kelda151','auto')
  const resolved=s=>['Delivered','Diverted'].includes(s.battle.cargo.state)
  while(!s.result&&!resolved(s)&&!(s.battle.own.water>0&&supportState(s,2).available))step(s)
  assert.ok(!s.result)
  const c=s.battle.cargo,f=c.ferry
  const decision=resolved(s)?null:{time:s.time,cargo:c.state,ferry:f.state,due:f.due,duration:f.duration,until:f.until}
  const queue=!!decision&&c.state!=='Waiting'
  // Keep Stores in reserve if the announced slot is still open or upcoming.
  const status=queue&&['Cleared','Rerouted'].includes(f.state)
  // Alternative fixed rule. Reserve if the advertised berth overlaps
  // 05:00–07:00, substituting actual release time once berthed.
  const start=f.state==='Berthed'?f.until-f.duration:Math.max(s.time,f.due)
  const schedule=queue&&(status||start>=420||start+f.duration<=300)
  function finish(spend){
    const run=structuredClone(s)
    if(spend)assert.ok(order(run,'support',2))
    while(!run.result&&!resolved(run))step(run)
    assert.ok(!run.result)
    const file=!filingIssue(run)
    return {cargo:run.battle.cargo.state,at:run.time,file,...play(run,file)}
  }
  const reserve=finish(false),assign=queue?finish(true):null
  if(assign){
    assert.equal(assign.cargo,reserve.cargo)
    assert.equal(assign.at,reserve.at)
  }
  return {seed,decision,reserve,assign,queue,status,schedule}
}
const used=new Set()
for(const file of ['core147/paired','core147/fresh','core147/reserve','core149/pairs','core150/routes150','core151/paired','core151/holdout']){
  const data=JSON.parse(readFileSync(new URL('../docs/evidence/'+file+'.json',import.meta.url)))
  for(const r of data.runs??data.rows)used.add(r.seed)
}
let seed=process.argv.includes('--holdout')?0x154beef:0x154babe
const rows=[]
for(let i=0;i<64;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  assert.ok(!used.has(seed))
  used.add(seed)
  rows.push(departure(seed))
}
const summary={}
for(const mode of ['reserve','queue','status','schedule']){
  const ends=rows.map(r=>(mode!=='reserve'&&r[mode]?r.assign:r.reserve).end)
  summary[mode]={assigned:mode==='reserve'?0:rows.filter(r=>r[mode]).length}
  for(const k of ['credit','home','timeout','lost'])summary[mode][k]=ends.filter(e=>e===k).length
}
console.log(JSON.stringify({summary,rows}))
