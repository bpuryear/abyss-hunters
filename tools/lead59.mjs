// node tools/lead59.mjs
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {forecast,order,step} from '../sim.js'
import {convoyAtOuter,transitConflict} from '../traffic.js'

// Keep the passive run untouched. This tests the time budget only. The
// forecast supplies first entry, not continued presence or survival.
function northFork(s){
  const fork=structuredClone(s)
  if(!order(fork,'divert'))return {at:s.time,available:false}
  assert.equal(fork.battle.traffic.diverted,false)
  const {arrival}=forecast(fork)
  const entry=arrival===undefined?null:s.time+arrival
  const conflict=transitConflict(fork,arrival)
  // Entry counts as tick one. A scheduled closure resets the hold.
  const start=conflict?fork.battle.traffic.opens:entry
  const finish=start===null?null:start+fork.goal.hold-1
  return {at:s.time,available:true,entry,conflict:conflict??null,finish,
    fits:finish!==null&&finish<=s.deadline}
}

const thresholds=[1800,1200,600,180]
function passive(seed){
  const s=startEncounter(seed,true,0,true,'crossing')
  const {traffic,convoy}=s.battle,gate=traffic.alternate
  const bergen=convoy.members.find(v=>v.name==='Bergen')
  assert.equal(gate.radius,290)
  const windows={}
  const row={seed,deadline:s.deadline,approach:null,closure:null}
  while(!s.result&&s.time<s.deadline){
    step(s)
    const gap=Math.hypot(bergen.x-gate.x,bergen.y-gate.y)-gate.radius
    for(const threshold of thresholds){
      if(!windows[threshold]&&gap<=threshold)windows[threshold]=northFork(s)
    }
    row.approach=windows[1800]
    if(!row.closure&&convoyAtOuter(s)){
      assert.equal(convoyAtOuter(s),bergen)
      row.closure=northFork(s)
      row.lead=row.closure.at-row.approach.at
    }
  }
  assert.ok(s.result)
  return {...row,end:s.time,windows}
}

const rows=Array.from({length:256},(_,seed)=>passive(seed))
const closed=rows.filter(r=>r.closure)
const paired=closed.filter(r=>r.approach.available&&r.closure.available)
const leads=closed.map(r=>r.lead).sort((a,b)=>a-b)
const n=leads.length
const count=f=>paired.filter(f).length
console.log(JSON.stringify({
  setup:'Crossing, Outer reach, standard watch, seeds 0–255. No player input in the observed run.',
  metric:'Elapsed seconds. First Bergen within 1800 m of the outer edge versus observed first closure. Independent North diversions forecast entry plus a continuous hold including entry, restarting after scheduled transit if needed. Assumes remaining in the gate and surviving until deadline.',
  runs:rows.length,
  approached:rows.filter(r=>r.approach).length,
  approachFits:rows.filter(r=>r.approach?.fits).length,
  approachedWithoutObservedClosure:rows.filter(r=>r.approach&&!r.closure).length,
  observedClosures:n,
  leadSeconds:n?{min:leads[0],median:(leads[(n-1)>>1]+leads[n>>1])/2,max:leads.at(-1)}:null,
  paired:{runs:paired.length,
    earlyOnly:count(r=>r.approach.fits&&!r.closure.fits),
    lateOnly:count(r=>!r.approach.fits&&r.closure.fits),
    both:count(r=>r.approach.fits&&r.closure.fits),
    neither:count(r=>!r.approach.fits&&!r.closure.fits)},
  alternatives:thresholds.map(metres=>({
    metres,observed:rows.filter(r=>r.windows[metres]).length,
    northFits:rows.filter(r=>r.windows[metres]?.fits).length,
    northFitsAmongClosures:closed.filter(r=>r.windows[metres]?.fits).length
  })),
  examples:[rows[118],rows[145]]
},null,2))
