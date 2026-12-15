// node tools/routes70.mjs > routes.json
// RAW=1 adds all individual locations, times and Workshop outcomes.
import assert from 'node:assert/strict'
import {startEncounter,watches} from '../planner.js'
import {step,order} from '../sim.js'
import {supportState} from '../support.js'
import {inside} from '../battle.js'
import {blocked} from '../traffic.js'

const seeds=Array.from({length:128},(_,i)=>257+i)
const point=v=>({x:Math.round(v.x),y:Math.round(v.y)})
const mean=values=>values.length?Number((values.reduce((sum,x)=>sum+x,0)/values.length).toFixed(2)):null
const strategies=['pump','repair','patch then repair']
function run(seed,outer,watch,policy,when){
  const s=startEncounter(seed,outer,watch,true,false)
  const b=s.battle
  if(!b.guided)order(s,'guide')
  assert.ok(b.guided&&s.targetSpeed===16)
  assert.equal(b.traffic.diverted,outer)
  const destination=outer?b.traffic.alternate:b.traffic.main
  const gap=()=>Math.max(0,Math.hypot(s.x-destination.x,s.y-destination.y)-destination.radius)
  let closest=gap(),entry=null,repairs=0,peak=0,wet=0,started=null,completed=null
  let workshop=when?'incident not reached':'not requested'
  const incidents=[]
  while(!s.result){
    step(s)
    assert.equal(s.goal.name,destination.name)
    closest=Math.min(gap(),closest)
    if(!entry&&inside(s))entry={time:s.time,...point(s),trafficBlocked:!!blocked(s)}
    if(started&&!completed&&supportState(s,0).done)completed=s.time
    if(s.result)break
    if(b.own.water)wet++
    peak=Math.max(peak,b.own.water)
    if(b.lastOwn===s.time){
      incidents.push(s.time)
      if(incidents.length===when){
        const job=supportState(s,0)
        if(!job.available){
          workshop=b.support.left<job.remaining?'insufficient crew time':job.blocked?'room flooded':'other unavailable'
        }else{
          assert.ok(order(s,'support',0))
          started=s.time
          workshop='accepted'
        }
      }
      if(policy==='pump'){
        if(!b.pumping)assert.ok(order(s,'pump'))
      }else if(policy==='patch then repair'&&incidents.length===1){
        assert.ok(order(s,'patch'))
      }else{
        const kits=s.repairs
        order(s,'repair')
        if(s.repairs<kits)repairs++
      }
    }
    // Repair sets the speed order to zero. Resume only outside the selected circle.
    if(!s.repairing&&!inside(s)&&!s.targetSpeed){
      if(!b.guided)order(s,'guide')
      order(s,'speed',16)
    }
  }
  assert.equal(s.result,'loss')
  const afloat=s.hull>0
  if(afloat)assert.equal(s.time,s.deadline)
  return {seed,gate:{name:destination.name,...point(destination),radius:destination.radius},
    entry,closestGapM:Math.round(closest),end:{time:s.time,...point(s),inside:inside(s)},afloat,
    incidents,workshop,started,completed,repairs,kitsLeft:s.repairs,wet,peak}
}

const records=[]
for(const [watch,budget] of watches.entries())for(const policy of strategies){
  const north=new Map()
  for(const outer of [false,true]){
    let baseline
    for(const when of [0,1,2,3]){
      const rows=seeds.map(seed=>run(seed,outer,watch,policy,when))
      baseline??=rows
      if(!outer)north.set(when,rows)
      const count=fn=>rows.filter(fn).length
      const entered=rows.filter(r=>r.entry)
      const jobs={}
      for(const r of rows)jobs[r.workshop]=(jobs[r.workshop]??0)+1
      records.push({crew:budget.name,route:rows[0].gate.name,policy,workshopIncident:when||null,
        runs:rows.length,jobs,completed:count(r=>r.completed!==null),
        afloat:count(r=>r.afloat),entered:entered.length,enteredWhileBlocked:count(r=>r.entry?.trafficBlocked),
        afloatInsideAtTimeout:count(r=>r.afloat&&r.end.inside),
        meanFirstEntrySeconds:mean(entered.map(r=>r.entry.time)),
        meanClosestGapM:mean(rows.map(r=>r.closestGapM)),
        meanWetSeconds:mean(rows.map(r=>r.wet)),meanPeakWater:mean(rows.map(r=>r.peak)),
        meanRepairs:mean(rows.map(r=>r.repairs)),meanKitsLeft:mean(rows.map(r=>r.kitsLeft)),
        vsNoSupport:{
          gainedAfloat:count((r,i)=>r.afloat&&!baseline[i].afloat),
          lostAfloat:count((r,i)=>!r.afloat&&baseline[i].afloat),
          gainedEntry:count((r,i)=>r.entry&&!baseline[i].entry),
          lostEntry:count((r,i)=>!r.entry&&baseline[i].entry)
        },
        ...(outer?{vsNorth:{
          differentSurvival:count((r,i)=>r.afloat!==north.get(when)[i].afloat),
          onlyNorthEntered:count((r,i)=>!r.entry&&north.get(when)[i].entry),
          onlyOuterEntered:count((r,i)=>r.entry&&!north.get(when)[i].entry)
        }}:{}),
        sample:rows[0],...(process.env.RAW==='1'?{rows}:{})})
    }
  }
}
console.log(JSON.stringify({
  setup:'Planned Coastal drill, same seeds 257–384 on North passage and Outer reach. All three crew budgets.',
  runs:records.length*seeds.length,
  navigation:'Direct auto helm at 16 kn from departure. Resume 16 kn outside the circle after repairs. No rerouting.',
  orders:'Pump starts continuous pumping on first breach. Repair requests a repair at each breach. Patch then repair uses the emergency patch first and requests repairs at later breaches. Workshop is requested once before the main crew order on the specified nonterminal incident, if available. No retries.',
  measurements:'Metres from patrol origin, rounded coordinates. Entry means physical circle entry, even if traffic is present. Gap is closest distance to circle edge, zero inside. Times in elapsed seconds. Wet seconds and peak water (out of 600) exclude the terminal tick. Jobs completed may be fewer than accepted.',
  limitations:'No mission actions. All trials lost the mission. Afloat means positive hull at timeout. Entry does not qualify as a completed hold. Earlier losses shorten exposure. Sample is the first matched seed, set RAW=1 for every row.',
  records
},null,2))
