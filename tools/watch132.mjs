// node tools/watch132.mjs > docs/evidence/core132/watch.json
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {recalled} from '../patrol-duty.js'
import {select,staffed,finish,summary,trial} from './north123.mjs'

function timed(s,time){
  while(s.time<time&&!s.result)step(s)
  assert.equal(s.time,time)
}
function compare(seed){
  const start=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(start.battle.duty.mode,'sealed')
  const initial=staffed(start)
  function branch(pilotAt){
    const s=structuredClone(start)
    s.battle.convoy.pilotAt=pilotAt
    select(s,initial)
    timed(s,60)
    const recall=recalled(s)
    const options=[60,90,120,150,180].map(at=>{
      const x=structuredClone(s)
      timed(x,at)
      if(at<180)order(x,'speed',0)
      timed(x,180)
      const d=x.battle.duty
      return {at,range:Math.ceil(Math.hypot(x.x-d.x,x.y-d.y)),secured:!!x.battle.secured}
    })
    if(!recall)order(s,'speed',0)
    timed(s,180)
    assert.ok(s.battle.secured)
    const north=finish(s,'north'),outer=finish(s,'outer')
    return {pilotAt,recall,options,north,outer,only:north.result===outer.result?null:north.result==='win'?'north':'outer'}
  }
  const early=branch(660),late=branch(1020)
  assert.deepEqual(early.options,late.options)
  const natural=trial(seed)
  const matched=start.battle.convoy.pilotAt===660?early:late
  for(const lane of ['north','outer'])assert.deepEqual(matched[lane],natural[lane])
  return {seed,early,late,natural}
}
const rows=Array.from({length:96},(_,i)=>compare(512345001+i*3))
const count=f=>rows.filter(f).length
const changes={}
for(const lane of ['north','outer']){
  const win=b=>b[lane].result==='win'
  changes[lane]={earlyOnly:count(r=>win(r.early)&&!win(r.late)),lateOnly:count(r=>!win(r.early)&&win(r.late))}
}
console.log(JSON.stringify({method:'Synthetic matched appointments before tick 1, fixed approach. Stop orders at 60/90/120/150 or keep going (180). Assignment sampled at 180, returns only after responding to dispatch. Natural trials follow north123.',natural:summary(rows.map(r=>r.natural)),changes,
  flips:count(r=>r.early.only&&r.late.only&&r.early.only!==r.late.only),
  stops:rows[0].early.options.map(({at},i)=>({at,secured:count(r=>r.early.options[i].secured)})),rows},null,2))
