// node tools/shore124.mjs > docs/evidence/core124/shore.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {recalled} from '../patrol-duty.js'

function runUntil(s,time){
  while(!s.result&&s.time<time)step(s)
}
function steer(s,lane,speed){
  if(Boolean(s.battle.traffic.diverted)!==(lane==='outer'))assert.ok(order(s,'divert'))
  if(!s.battle.guided)order(s,'guide')
  order(s,'speed',speed)
  assert.ok(s.battle.guided)
  assert.equal(s.targetSpeed,speed)
}

const rows=[],excluded=[]
const plans=['north16','north18','outer16','outer18']
for(let seed=3;seed<=288;seed+=3){
  const state=startEncounter(seed,false,0,true,'ocean112')
  assert.equal(state.battle.duty.mode,'sealed')
  runUntil(state,60)
  if(!recalled(state)){
    excluded.push(seed)
    continue
  }
  // Same departure, but react as soon as the public order arrives.
  const early=structuredClone(state)
  steer(early,'north',16)
  runUntil(early,early.deadline)
  assert.equal(early.battle.secured,180)
  runUntil(state,179)
  assert.ok(!state.result&&!state.battle.guided&&!state.battle.secured)
  const keep=structuredClone(state)
  step(keep)
  assert.equal(keep.result,'loss')
  assert.match(keep.reason,/Recall missed/)
  const row={seed,keep:keep.time,early:{time:early.time,result:early.result}}
  for(const plan of plans){
    const s=structuredClone(state)
    assert.ok(order(s,'handover'))
    const b=s.battle
    assert.equal(b.duty.handedAt,179)
    steer(s,plan.slice(0,-2),Number(plan.slice(-2)))
    assert.equal(s.goal.hold,210)
    let firstEntry,coolingTicks=0
    while(!s.result&&s.time<s.deadline){
      step(s)
      if(b.drive?.cooldown)coolingTicks++
      if(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)firstEntry??=s.time
    }
    assert.equal(s.result,'loss')
    assert.equal(s.goal.hold,210)
    const returned=!!b.duty.returned
    assert.equal(returned,b.plan.seconds===210)
    if(!returned)assert.equal(s.time,s.deadline)
    row[plan]={time:s.time,returned,credit:b.plan.seconds,firstEntry:firstEntry??null,coolingTicks}
  }
  rows.push(row)
}
assert.ok(rows.length>=32)
const count=f=>rows.filter(f).length
const summary={tested:rows.length,keepMissed:count(r=>r.keep===180),earlyWins:count(r=>r.early.result==='win'),
  returned:Object.fromEntries(plans.map(p=>[p,count(r=>r[p].returned)])),
  any:count(r=>plans.some(p=>r[p].returned)),none:count(r=>plans.every(p=>!r[p].returned))}
console.log(JSON.stringify({
  method:'Historical manual Sealed starts 3 through 288 in steps of 3. Exclude Relief. Keep 9 kn manual until missed Recall, or hand over at 179 s and order Auto to one passage at one speed. Every handover forfeits the assignment. Returned counts full holds only. Early control orders Auto North at 16 kn when Recall is announced at 60 s. All times in simulation seconds.',
  summary,excluded,rows
}))
