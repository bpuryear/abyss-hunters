// node tools/auto125.mjs > docs/evidence/core125/auto.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {stationWatch} from '../command-watch.js'
import {watchHelm} from '../helm-action.js'

function advance(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
}

function finish(start,estimate,action){
  const s=structuredClone(start)
  if(action){
    order(s,action.key,action.value)
    assert.ok(s.battle.guided)
    assert.equal(s.targetSpeed,16)
  }
  advance(s,180)
  const {duty,secured}=s.battle
  const metres=Math.ceil(Math.hypot(s.x-duty.x,s.y-duty.y))
  const pass=secured===180
  assert.equal(!!s.result,!pass)
  assert.equal(estimate.passes,pass,'Station outcome for #'+s.battle.c.seed)
  assert.equal(Math.ceil(estimate.gap),metres,'Distance for #'+s.battle.c.seed)
  return {forecast:estimate.passes,pass,metres}
}

function trial(seed,at=60,resume=false){
  const s=startEncounter(seed,false,0,true,'ocean112',resume?'auto':'manual')
  assert.equal(s.battle.duty.mode,'sealed')
  advance(s,59)
  assert.ok(!watchHelm(s)?.station)
  advance(s,60)
  if(resume)order(s,'speed',0)
  advance(s,at)
  const before=structuredClone(s)
  const current=stationWatch(s)
  const action=watchHelm(s)
  assert.deepEqual(s,before)
  assert.equal(action.key,resume?'speed':'guide')
  assert.ok(action.station)
  const keep=finish(s,current)
  const auto=finish(s,action.station,action)
  return {seed,at,dispatch:current.recall?'Recall':'Relief',button:action.text,keep,auto}
}

const rows=Array.from({length:96},(_,i)=>trial((i+1)*3))
const count=f=>rows.filter(f).length
const summary={departures:rows.length,branches:rows.length*2,
  recall:count(r=>r.dispatch==='Recall'),relief:count(r=>r.dispatch==='Relief'),
  keepPass:count(r=>r.keep.pass),autoPass:count(r=>r.auto.pass),
  rescued:count(r=>!r.keep.pass&&r.auto.pass),cost:count(r=>r.keep.pass&&!r.auto.pass)}
assert.equal(summary.rescued,45)
assert.equal(summary.cost,51)
const boundaries=[trial(3,154),trial(3,155),trial(6,153),trial(6,154),trial(6,127,true),trial(6,128,true)]
assert.deepEqual(boundaries.map(r=>r.auto.pass),[true,false,false,true,false,true])
console.log(JSON.stringify({
  method:'Manual North, 9 kn, Sealed watch seeds 3 through 288 in steps of 3. At dispatch compare keeping orders and clicking the helm action. Each branch runs without further inputs to 03:00. Verify station check and distance rounded up to whole metres. Pass measures assignment clearance only. Times are elapsed seconds.',
  summary,rows,
  boundaryMethod:'One-second pairs. First four start manual. Final two start Auto, stop at 01:00, then compare remaining stopped with resuming at the stated time.',
  boundaries
}))
