// node tools/omitted123.mjs > docs/evidence/core123/omitted.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {passageWindows,projectHold} from '../passage-window.js'
import {comparePassages} from '../passage-review.js'

const at=332,plans=['keep','divert','guide'],rows=[],excluded=[]
function branch(state,plan,expected){
  const s=structuredClone(state)
  if(plan!=='keep')order(s,plan)
  const lane=s.goal.name,posted=s.goal.hold,ordered=s.targetSpeed
  const schedule=passageWindows(s)
  const {noWindow,eta,finish}=projectHold(s,schedule)
  if(expected){
    assert.equal(expected.required,posted)
    assert.equal(expected.noWindow,noWindow)
    assert.equal(expected.finish,finish)
  }
  const changes=[]
  let firstCredit=null
  while(!s.result&&s.time<s.deadline){
    const before=s.goal.hold
    step(s)
    assert.equal(s.goal.name,lane)
    if(before!==s.goal.hold)changes.push({time:s.time,before,after:s.goal.hold})
    if(s.battle.plan.seconds)firstCredit??=s.time
  }
  assert.ok(s.result)
  return {lane,ordered,posted,noWindow,uncertain:schedule.unknown,entryEstimate:eta?at+eta:null,
    finishEstimate:finish??null,changes,arrival:s.battle.convoy.arrivedAt??null,finalHold:s.goal.hold,
    firstCredit,credited:s.battle.plan.seconds,result:s.result,end:s.time}
}
for(let seed=1;seed<=96;seed++){
  const state=startEncounter(seed,false,0,true,'ocean112')
  if(state.battle.duty?.mode!=='sealed')continue
  while(!state.result&&state.time<at)step(state)
  const b=state.battle
  const reason=state.result?'finished':!b.secured?'unsecured':b.guided?'guided':null
  const comparison=reason?null:comparePassages(state)
  if(!comparison){
    excluded.push({seed,reason:reason??'no comparison'})
    continue
  }
  const keep=branch(state,'keep',comparison.current)
  const divert=branch(state,'divert',comparison.alternate)
  const guide=branch(state,'guide',comparison.auto)
  rows.push({seed,pilotDue:b.convoy.pilotAt,keep,divert,guide})
}
const subset=rows.filter(r=>r.keep.noWindow&&r.divert.noWindow)
const wins=group=>Object.fromEntries(plans.map(p=>[p,group.filter(r=>r[p].result==='win').length]))
assert.equal(rows.length+excluded.length,32)
assert.equal(rows.length,19)
assert.equal(subset.length,12)
assert.deepEqual(wins(subset),{keep:0,divert:1,guide:12})
const {divert,pilotDue}=subset.find(r=>r.seed===27)
assert.deepEqual(divert.changes,[{time:611,before:210,after:12}])
assert.equal(divert.arrival,611)
assert.ok(divert.arrival<=pilotDue)
assert.equal(divert.end,1282)
assert.equal(divert.result,'win')
console.log(JSON.stringify({
  method:'Historical seeds 1–96, Open ocean Sealed watches only. No inputs through 05:32. Fork active secured manual returns offering comparison. Keep orders, change lane or engage Auto on the same lane. Run to result without further inputs.',
  key:'Times and holds in seconds. Entry and finish are estimates at 05:32 with posted terms. Arrival records Fjord reaching port. Changes record actual hold revisions. No window means no full hold under posted terms. Uncertainty refers to civilian traffic.',
  limitation:'Conditional historical sample. Does not measure player decisions or generalize to different departure orders.',
  sealed:rows.length+excluded.length,excluded,eligible:rows.length,eligibleWins:wins(rows),
  bothNoWindow:subset.map(r=>r.seed),bothNoWindowWins:wins(subset),rows
},null,2))
