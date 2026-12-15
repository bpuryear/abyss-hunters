// Matched schedule sensitivity. Fix the first booking even when Outer looks better.
// Test both public revisions on a clone of the same voyage at 02:00.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {slotEstimate} from '../slot-offer.js'
import {applySchedule} from '../permit104.js'

const fast=process.env.FAST==='1'
function margins(s){
  const original=structuredClone(s)
  const result=[false,true].map(outer=>{
    const x=slotEstimate(s,outer)
    assert.ok(x)
    return x.finish?x.close-x.finish:null
  })
  assert.deepEqual(s,original)
  return result
}
const compare=([n,o])=>Math.sign((n??-9999)-(o??-9999))
const score={
  seeds:[90001,90096],departures:96,pairedCases:192,
  protocol:(fast?'Order 28 kn at 120 after booking. Display estimates still assume 16 kn. ':'')+'North at 60 for all departures. Force each public schedule at 120. Signed elapsed seconds are positive on success and negative on failure. Margin arrays are North then Outer, in seconds. Missing estimates rank last. Revised ties stay North. Best counts any win among the two Auto plans.',
  initialNorthLarger:0,initialTies:0,strictReversals:[],strictWithInitialNorth:[],
  wins:{stay:0,switch:0,switchIfNorthShortened:0,largerRevisedMargin:0,best:0},
  northEarly:{onlyNorth:0,onlyOuter:0,both:0,neither:0},
  outerEarly:{onlyNorth:0,onlyOuter:0,both:0,neither:0},
  rows:[]
}
function finish(initial,outer){
  const s=structuredClone(initial)
  assert.ok(order(s,outer?'outerSlot':'northSlot'))
  assert.equal(s.battle.traffic.diverted,outer)
  assert.equal(s.targetSpeed,16)
  if(fast){
    order(s,'speed',28)
    assert.equal(s.targetSpeed,28)
  }
  assert.ok(s.battle.secured&&s.battle.guided)
  assert.equal(s.deadline,outer?s.battle.duty.outerClose:s.battle.duty.northClose)
  while(!s.result){
    const t=s.time
    step(s)
    assert.equal(s.time,t+1)
    assert.ok(s.time<=s.deadline)
  }
  assert.ok(['win','loss'].includes(s.result))
  return s.result==='win'?s.time:-s.time
}
function examine(initial,earlyNorth){
  const s=structuredClone(initial)
  applySchedule(s,earlyNorth)
  assert.deepEqual([s.battle.duty.northClose,s.battle.duty.outerClose],earlyNorth?[885,1215]:[1005,1095])
  const revised=margins(s)
  const north=finish(s,false),outer=finish(s,true)
  const n=north>0,o=outer>0
  const result=n?(o?'both':'onlyNorth'):(o?'onlyOuter':'neither')
  score[earlyNorth?'northEarly':'outerEarly'][result]++
  const w=score.wins
  w.stay+=n
  w.switch+=o
  w.switchIfNorthShortened+=earlyNorth?o:n
  w.largerRevisedMargin+=compare(revised)>=0?n:o
  w.best+=n||o
  return {revised,north,outer,result}
}
for(let seed=90001;seed<=90096;seed++){
  const s=startEncounter(seed,false,0,true,'exchange','auto')
  for(let i=1;i<=60;i++)step(s)
  assert.equal(s.time,60)
  const initial=margins(s)
  const preference=compare(initial)
  if(preference>0)score.initialNorthLarger++
  if(preference===0)score.initialTies++
  assert.ok(order(s,'northSlot'))
  for(let i=61;i<=120;i++)step(s)
  assert.equal(s.time,120)
  const northEarly=examine(s,true),outerEarly=examine(s,false)
  if(new Set([northEarly.result,outerEarly.result]).size===2&&
    [northEarly,outerEarly].every(r=>r.result.startsWith('only'))){
    score.strictReversals.push(seed)
    if(preference>0)score.strictWithInitialNorth.push(seed)
  }
  score.rows.push({seed,initial,northEarly,outerEarly})
}
score.initialNorthFraction=score.initialNorthLarger/score.departures
score.reversalCount=score.strictReversals.length
console.log(JSON.stringify(score,null,2))
