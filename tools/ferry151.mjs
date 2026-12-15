import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'

// The same crew and route depart twice. No intervention or early exit on a queue.
function run(seed,version){
  const s=startEncounter(seed,false,2,true,version,'auto')
  const b=s.battle,c=b.cargo
  assert.ok(b.guided&&!b.traffic.diverted&&s.repairs===3&&b.support.left===30)
  assert.equal(!!c.ferry,version==='kelda151')
  const events=[]
  while(!s.result&&!['Delivered','Diverted'].includes(c.state)){
    const last=c.state,priority=c.priority
    step(s)
    if(last!==c.state||priority!==c.priority)events.push(c.state==='Waiting'?[s.time,c.state,c.priority??'Bergen']:[s.time,c.state])
  }
  assert.ok(['Delivered','Diverted'].includes(c.state),'Unexpected exit '+seed+' '+version+' '+c.state)
  assert.equal(s.time,c.at)
  return {cargo:c.state,at:c.at,events,ferry:c.ferry}
}

function previous(file){
  const data=JSON.parse(readFileSync(new URL('../docs/evidence/'+file+'.json',import.meta.url)))
  return (data.runs??data.rows).map(row=>row.seed)
}
const used=new Set(['core147/paired','core147/fresh','core147/reserve','core149/pairs','core150/routes150'].flatMap(previous))
const rows=[]
const holdout=process.argv.includes('--holdout')
if(holdout)for(const seed of previous('core151/paired'))used.add(seed)
let seed=holdout?0x151babe:0x151affe
for(let i=0;i<128;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  assert.ok(!used.has(seed))
  used.add(seed)
  rows.push({seed,kelda147:run(seed,'kelda147'),kelda151:run(seed,'kelda151')})
}
function timing(times){
  if(!times.length)return null
  times.sort((a,b)=>a-b)
  const m=Math.floor(times.length/2)
  return {min:times[0],median:(times[m]+times[times.length-1-m])/2,max:times.at(-1)}
}
const pairs={}
for(const {kelda147:a,kelda151:b} of rows){
  const key=a.cargo+'/'+b.cargo
  pairs[key]=(pairs[key]||0)+1
}
const summary={starts:rows.length,pairs}
for(const key of ['kelda147','kelda151']){
  const runs=rows.map(row=>row[key])
  summary[key]={
    deliveredAt:timing(runs.filter(r=>r.cargo==='Delivered').map(r=>r.at)),
    divertedAt:timing(runs.filter(r=>r.cargo==='Diverted').map(r=>r.at)),
    queued:runs.filter(r=>r.events.some(([,event])=>event==='Waiting')).length
  }
}
console.log(JSON.stringify({summary,rows}))
