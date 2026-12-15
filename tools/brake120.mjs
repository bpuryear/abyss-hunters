// Repeat the approach forecast on Sealed watches, counting only real hull
// damage and winning no credit for a synthetic change to boat condition.
import {startEncounter} from '../planner.js'
import {isWatch} from '../ocean-choice.js'
import {recalled} from '../patrol-duty.js'
import {order,step} from '../sim.js'
import {repairStop} from '../damage-sheet.js'
import assert from 'node:assert/strict'
const rows=[]
const gap=s=>Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-s.goal.radius
for(let seed=1;seed<=192;seed++){
  if(!isWatch(seed))continue
  for(const outer of [false,true]){
    const s=startEncounter(seed,outer,0,true,'ocean112','auto')
    const row={seed,outer,samples:[]}
    rows.push(row)
    order(s,'depth',0)
    while(!s.result&&s.time<180){
      step(s)
      if(s.time===60){
        if(!recalled(s))order(s,'speed',0)
        order(s,'depth',38)
      }
    }
    if(!s.battle.secured){row.skip='assignment';continue}
    if(s.hull>=100){row.skip='undamaged';continue}
    if(!s.battle.guided)order(s,'guide')
    order(s,'speed',16)
    for(const distance of [500,130,0]){
      while(!s.result&&gap(s)>distance)step(s)
      if(s.result||s.time+60>s.deadline)break
      const predicted=repairStop(s)
      const trial=structuredClone(s)
      order(trial,'repair')
      assert.equal(trial.repairing,60)
      while(trial.repairing&&!trial.result)step(trial)
      const actual=gap(trial)
      const complete=!trial.repairing
      row.samples.push({time:s.time,predicted,actual,complete,credit:trial.battle.plan.seconds})
    }
  }
}
const samples=rows.flatMap(r=>r.samples),complete=samples.filter(r=>r.complete)
const errors=complete.map(r=>Math.abs(r.actual-r.predicted))
const totals={routes:rows.length,damagedApproaches:rows.filter(r=>r.samples.length).length,
  samples:samples.length,complete:complete.length,earlyEnds:samples.length-complete.length,
  worstMetres:Math.max(...errors),sideErrors:complete.filter(r=>(r.actual>0)!==(r.predicted>0)).length}
console.log(JSON.stringify({method:'Sealed watches in 1–192, both routes. Surface until 60 s, then descend. Obey dispatch, take Auto at 180 s. Test hull repairs at first approach within 500, 130 and 0 m of the circle edge. Exclude early endings from stop error. No speed reset after repair.',totals,rows}))
assert.ok(errors.length>0&&totals.worstMetres<1e-6)
