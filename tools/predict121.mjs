// Compare the posted terms on the damage screen with the complete return.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {repairReturns} from '../repair-return.js'
import {decodeBattle} from '../single-check.js'
import {step,order} from '../sim.js'
import {clock} from '../operations.js'

const file=process.argv.includes('--holdout')?'holdout':'critical'
const source=JSON.parse(readFileSync(new URL('../docs/evidence/core121/'+file+'.json',import.meta.url)))
const rows=[]
for(const {seed,raw,keep,repair16} of source.rows){
  const {state:s}=decodeBattle(raw)
  const p=repairReturns(s)
  for(const plan of ['keep','stop','resume']){
    const t=structuredClone(s)
    if(plan==='stop')order(t,'repair')
    if(plan==='resume')assert.equal(order(t,'repairResume'),true)
    while(!t.result)step(t)
    const actual=t.result==='win'?clock(t.time):'No finish'
    const manual=plan==='resume'?repair16:plan==='keep'?keep:null
    if(manual){
      assert.equal(t.result,manual.result)
      assert.equal(t.time,manual.end.time)
      assert.equal(t.hull,manual.end.hull)
      assert.equal(t.repairs,manual.end.kits)
    }
    rows.push({seed,plan,estimate:p[plan],ifChanged:p.change?.[plan],actual,hold:s.goal.hold,finalHold:t.goal.hold})
  }
}
const misses=rows.filter(r=>r.estimate!==r.actual)
const unmatched=misses.filter(r=>r.ifChanged!==r.actual)
console.log(JSON.stringify({method:'Three displayed plans at 04:00, no follow-up input. Reuse critical trial openings. Compare the queued order with the manual restart. Count any posted-time mismatch as a miss. Unmatched means neither posted nor swap time matches.',trials:rows.length,misses,unmatched,wrongBranch:rows.filter(r=>(r.hold===r.finalHold?r.estimate:r.ifChanged)!==r.actual),rows}))
