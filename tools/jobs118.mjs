// node tools/jobs118.mjs > docs/evidence/core118/jobs.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {isWatch} from '../ocean-choice.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {blocked} from '../traffic.js'
import {escortAt} from '../crossing.js'
import {seconds,supportState} from '../support.js'

const plans={idle:[],quartersWorkshop:[1,0],quartersWorkshopReserve:[1,0],stores:[2]}
function run(s,jobs,limit){
  const b=s.battle
  assert.ok(!b.duty&&s.single)
  let spent=0,consecutive=0,occupied=null
  const starts=[],repairs=[]
  while(!s.result){
    const working=s.repairing
    step(s)
    respond(s)
    const g=s.goal
    const inside=Math.hypot(s.x-g.x,s.y-g.y)<=g.radius
    consecutive=inside&&!blocked(s)&&!escortAt(s,b.traffic.diverted?'alternate':'main')?consecutive+1:0
    if(consecutive>=g.hold)occupied??=s.time
    if(s.result)break
    if(working&&!s.repairing)order(s,'speed',16)
    if(spent<limit&&b.lastOwn===s.time&&s.repairs&&s.time+60<s.deadline){
      const before=s.repairs
      order(s,'repair')
      if(before>s.repairs)repairs.push(s.time)
      spent+=before-s.repairs
    }
    const next=jobs[starts.length]
    if(next!=null&&b.support.active===-1&&supportState(s,next).available){
      assert.ok(order(s,'support',next))
      starts.push(s.time)
    }
  }
  const complete=jobs.filter(i=>b.support.progress[i]===seconds[i]).length
  assert.equal(s.repairs,2+Number(b.support.progress[0]===seconds[0])-spent)
  return {starts,complete,spent,firstRepair:repairs[0]??null,lastRepair:repairs.at(-1)??null,occupied,alive:s.hull>0,end:s.time,water:b.own.water,result:s.result}
}
const runs=[]
for(let seed=1;seed<=96;seed++){
  if(isWatch(seed))continue
  const outer=startEncounter(seed,false,0,true,'ocean112').goal.hold!==12
  const initial=startEncounter(seed,outer,0,true,'ocean112','auto')
  assert.equal(initial.goal.hold,12)
  const row={seed,outer}
  for(const [name,jobs] of Object.entries(plans))row[name]=run(structuredClone(initial),jobs,name==='quartersWorkshopReserve'?2:Infinity)
  runs.push(row)
}
const totals={}
for(const [name,jobs] of Object.entries(plans)){
  const rows=runs.map(r=>r[name])
  const count=f=>rows.filter(f).length
  totals[name]={started:count(r=>r.starts.length),completed:jobs.map((_,i)=>count(r=>r.complete>i)),
    spent:rows.reduce((sum,r)=>sum+r.spent,0),thirdSpent:count(r=>r.spent===3),
    occupied:count(r=>r.occupied!=null),alive:count(r=>r.alive),both:count(r=>r.alive&&r.occupied!=null),wins:count(r=>r.result==='win')}
}
const changed={}
for(const field of ['occupied','alive','both','spent','end','water','result']){
  const value=r=>field==='occupied'?r.occupied!=null:field==='both'?r.alive&&r.occupied!=null:r[field]
  changed[field]=runs.filter(r=>new Set(Object.keys(plans).map(name=>value(r[name]))).size>1).map(r=>r.seed)
}
console.log(JSON.stringify({
  method:'Current Open ocean seeds 1–96 excluding 32 sealed watches. Standard crew. Auto toward exit with the initially shorter hold, no diversion or assignment orders. Request repair after each incident with kit and over 60 seconds left. The Reserve control stops after spending two kits. Resume 16 kn after work. Start support jobs in order as soon as each becomes available. No other support work.',
  key:'starts, firstRepair, lastRepair and end in seconds. Repair times count accepted orders. complete counts finished jobs in sequence. spent counts repair kits. occupied records first uninterrupted clear exit timer independent of assignment, even if later lost. alive means positive hull at simulation end. both requires occupied and alive. changed lists seeds where plans differ, treating occupied as boolean. water is final flooding.',
  departures:runs.length,totals,changed,runs
}))
