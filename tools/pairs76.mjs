// Compare playable time only. Both departures use the same seed and default
// orders. Exclude all movement beyond the first result of each run.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {convoyAtOuter} from '../traffic.js'
import {convoyEvent} from '../convoy.js'

function voyage(seed,mode){
  const s=startEncounter(seed,true,0,true,mode)
  const g=s.battle.convoy
  const row={reports:[],yielded:false,entered:null,cleared:null}
  while(!s.result&&s.time<s.deadline){
    step(s)
    if(convoyEvent(g,s.time))row.reports.push(s.time)
    if(g.members.some(v=>v.job==='Yielding'))row.yielded=true
    if(convoyAtOuter(s))row.entered??=s.time
    else if(row.entered!==null)row.cleared??=s.time
  }
  row.stop=s.time
  return row
}
const pairs=[]
for(let seed=0;seed<256;seed++){
  const classic=voyage(seed,'crossing75')
  const current=voyage(seed,'crossing')
  assert.equal(classic.reports.length,2)
  if(current.reports.length)assert.deepEqual(current,classic)
  pairs.push({seed,classic,current})
}
function counts(key){
  const rows=pairs.map(p=>p[key])
  return {sailings:rows.length,engineIncident:rows.filter(r=>r.reports.length).length,
    yielded:rows.filter(r=>r.yielded).length,entered:rows.filter(r=>r.entered!==null).length,
    cleared:rows.filter(r=>r.cleared!==null).length}
}
console.log(JSON.stringify({setup:'Crossing Outer, Standard, passive to result, seeds 0–255',
  classic:counts('classic'),current:counts('current'),pairs},null,2))
