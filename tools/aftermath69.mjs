// node tools/aftermath69.mjs > aftermath.json
// Set RAW=1 to include each matched seed. No browser or build required.
import assert from 'node:assert/strict'
import {startEncounter,watches} from '../planner.js'
import {order,step} from '../sim.js'
import {workrooms,supportState} from '../support.js'
import {full} from '../integrity.js'

const seeds=Array.from({length:128},(_,i)=>257+i)
const plans=[
  [],[0],[1],[2],[null,0],[null,1],[null,2],[1,0],[2,0],
  [null,null,0],[null,null,1],[null,null,2]
]

function run(seed,watch,jobs){
  const s=startEncounter(seed,false,watch,true,false)
  const {own}=s.battle
  const budget=s.battle.support.left
  const incidents=[],accepted=[],unavailable=[]
  let wet=0,peak=0,repairsStarted=0
  while(!s.result){
    step(s)
    if(s.result)break
    if(s.battle.lastOwn===s.time){
      const job=jobs[incidents.length]
      incidents.push(s.time)
      if(job!=null){
        if(supportState(s,job).available){
          assert.ok(order(s,'support',job))
          accepted.push(workrooms[job])
        }else unavailable.push(workrooms[job])
      }
      if(incidents.length===1)assert.ok(order(s,'patch'))
      else{
        const kits=s.repairs
        order(s,'repair')
        if(s.repairs<kits)repairsStarted++
      }
    }
    if(own.water>0)wet++
    peak=Math.max(peak,own.water)
  }
  assert.equal(s.result,'loss')
  const afloat=s.hull>0
  if(afloat)assert.equal(s.time,s.deadline)
  return {seed,incidents,accepted,unavailable,afloat,end:s.time,wet,peak,repairsStarted,
    completed:workrooms.filter((name,i)=>supportState(s,i).done),
    supportSpent:budget-s.battle.support.left,kitsLeft:s.repairs}
}

const records=[]
for(const [watch,budget] of watches.entries()){
  let baseline
  for(const jobs of plans){
    const rows=seeds.map(seed=>run(seed,watch,jobs))
    baseline??=rows
    const count=f=>rows.filter(f).length
    const mean=key=>Number((rows.reduce((sum,r)=>sum+r[key],0)/rows.length).toFixed(2))
    const requested=jobs.filter(j=>j!=null).length
    records.push({
      crew:budget.name,startingKits:budget.kits,supportSeconds:budget.seconds,
      supportByIncident:jobs.map(job=>job==null?null:workrooms[job]),
      runs:rows.length,allJobsAccepted:count(r=>r.accepted.length===requested),
      allJobsCompleted:count(r=>r.completed.length===requested),
      anyJobUnavailable:count(r=>r.unavailable.length>0),
      afloat:count(r=>r.afloat),gainedVsNoSupport:count((r,i)=>r.afloat&&!baseline[i].afloat),
      lostVsNoSupport:count((r,i)=>!r.afloat&&baseline[i].afloat),
      meanWetSeconds:mean('wet'),meanPeakWater:mean('peak'),meanEndSeconds:mean('end'),
      meanRepairsStarted:mean('repairsStarted'),meanSupportSpent:mean('supportSpent'),
      meanKitsLeft:mean('kitsLeft'),...(process.env.RAW==='1'?{rows}:{})
    })
  }
}
console.log(JSON.stringify({
  setup:'Coastal drill, North passage, planned encounters, identical seeds across all arms.',
  seeds:[seeds[0],seeds.at(-1)],runs:records.length*seeds.length,
  policy:'On each nonterminal incident, request the listed support job first if available. Null or omitted means no change. Patch on incident one, attempt a full repair at each later incident. No other inputs.',
  metrics:'Afloat means hull above zero at timeout. Wet seconds and peak sample each completed nonterminal tick, including draining. Earlier losses shorten exposure. Water capacity is '+full+'.',
  limitations:'Every run ends in mission defeat. Unavailable support requests are skipped, so rows with incomplete assignment are not evidence of a completed job effect.',
  records
},null,2))
