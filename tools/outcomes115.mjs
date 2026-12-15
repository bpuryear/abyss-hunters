// node tools/outcomes115.mjs > docs/evidence/core115/outcomes.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {convoyImpact} from '../convoy-impact.js'
const rows=[]
for(let seed=1;seed<=96;seed++){
  const s=startEncounter(seed,false,0,true,'ocean112')
  const b=s.battle,g=b.convoy
  const row={seed,kind:b.duty?'watch':'standard',opening:convoyImpact(s),due:g.pilotAt}
  while(!s.result&&s.time<1200&&!b.transfer&&!b.missedPilot&&!g.arrivedAt){
    step(s)
    if(g.members[0].job==='Yielding')row.firstYield??=s.time
  }
  row.at=s.time
  row.decision=b.transfer?'moved':b.missedPilot?'missed':g.arrivedAt?'stayed':'unresolved'
  row.report=convoyImpact(s)
  if(b.transfer)assert.match(row.report,/swapped|in Outer/)
  if(b.missedPilot)assert.match(row.report,/missed|in Outer/)
  if(g.arrivedAt&&!b.transfer&&!b.missedPilot)assert.match(row.report,/unchanged|in Outer/)
  rows.push(row)
}
const totals={}
for(const {kind,decision} of rows){
  const counts=totals[kind]??={moved:0,missed:0,stayed:0,unresolved:0}
  counts[decision]++
}
console.log(JSON.stringify({method:'Open ocean 1–96, initial North, no input. Stop at pilot decision, Fjord arrival, game end or 20 minutes. Unresolved means no observed decision by stop.',totals,rows},null,2))
