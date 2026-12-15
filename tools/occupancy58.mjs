// node tools/occupancy58.mjs > docs/evidence/core58/occupancy.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {convoyAtOuter,occupied} from '../traffic.js'

function passive(seed){
  const s=startEncounter(seed,true,0,true,'crossing')
  const b=s.battle
  assert.ok(b.civilianCrossing&&b.traffic.diverted)
  const row={seed,entry:null,ship:null,clear:null,firstYield:null,bothOccupiedSeconds:0}
  // Sample after each real simulation tick, stopping at the result.
  while(!s.result&&s.time<s.deadline){
    step(s)
    const member=convoyAtOuter(s)
    if(member&&row.entry===null){
      row.entry=s.time
      row.ship=member.name
    }
    if(!member&&row.entry!==null)row.clear??=s.time
    if(member&&occupied(b.traffic,s.time))row.bothOccupiedSeconds++
    if(b.convoy.members.some(v=>v.job==='Yielding'))row.firstYield??=s.time
  }
  assert.ok(s.result)
  return {...row,end:s.time,result:s.result,reachedDeadline:s.time>=s.deadline}
}

const runs=Array.from({length:256},(_,seed)=>passive(seed))
const count=f=>runs.filter(f).length
console.log(JSON.stringify({
  setup:'Crossing, Outer reach, standard watch, seeds 0–255, no inputs after launch',
  metric:'First observed civilian occupancy and clearance in elapsed seconds, including the final tick. Measures passage occupancy only.',
  runs:runs.length,
  entered:count(r=>r.entry!==null),
  cleared:count(r=>r.clear!==null),
  yielded:count(r=>r.firstYield!==null),
  yieldedAndEntered:count(r=>r.firstYield!==null&&r.entry!==null),
  bothPassagesOccupied:count(r=>r.bothOccupiedSeconds>0),
  reachedDeadline:count(r=>r.reachedDeadline),
  losses:count(r=>r.result==='loss'),
  examples:[48,118,145].map(seed=>runs[seed])
},null,2))
