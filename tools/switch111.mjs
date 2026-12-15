import {startEncounter} from '../planner.js'
import {moveConvoy} from '../convoy.js'
import {scheduledTraffic} from '../bluewater.js'
import {projectHold} from '../passage-window.js'
import {convoyAtOuter} from '../traffic.js'
import {order,forecast} from '../sim.js'

const seeds = Array.from({length:96}, (_,i)=>i+1)

function schedule(s,pilotAt) {
  const copy=structuredClone(s)
  const {convoy,traffic}=copy.battle
  convoy.pilotAt=pilotAt
  const windows=[]
  let inside=false
  for(let t=1;t<=s.deadline;t++){
    moveConvoy(convoy,t,scheduledTraffic(traffic,t))
    const now=!!convoyAtOuter(copy)
    if(now&&!inside)windows.push({start:t,end:s.deadline+1})
    else if(inside&&!now)windows.at(-1).end=t
    inside=now
  }
  return {windows,splitAt:convoy.splitAt,arrival:convoy.arrivedAt}
}

import assert from 'node:assert/strict'
const durations=[60,90,120,150,180,200,210,220,240]
function assign(s,outer,long){
  const {traffic:t,plan}=s.battle
  t.main.hold=outer?long:12
  t.alternate.hold=outer?12:long
  s.goal.hold=plan.stops[0].hold=t.diverted?t.alternate.hold:t.main.hold
}

// The forecast emits positions only. At cruise and before gate entry,
// two successive samples fully determine heading and speed. Reject any
// departure outside that regime rather than silently dropping a hold.
function navigate(s,arrival){
  let previous
  const track=forecast(s,false,(t,x,y)=>{
    if(t===arrival-1)previous={x,y}
    if(t===arrival){
      const dx=x-previous.x,dy=y-previous.y
      const heading=(Math.atan2(dx,dy)*180/Math.PI+360)%360
      assert.ok(Math.abs(Math.hypot(dx,dy)/.514444-16)<1e-6)
      Object.assign(s,{x,y,heading,targetHeading:heading,time:t,speed:16,depth:s.targetDepth})
    }
  })
  assert.equal(s.time,arrival)
  assert.ok(!track.arrival||track.arrival>arrival)
  assert.ok(!track.trip)
}

function probe(seed){
  const start=startEncounter(seed,false,0,true,'ocean110','auto')
  const t=start.battle.traffic
  const north={windows:[{start:t.closes,end:t.opens}]}
  const outer=schedule(start,start.battle.convoy.pilotAt)
  if(!outer.splitAt)return []
  const {splitAt,arrival}=outer
  const rows=[]
  for(const fromOuter of [false,true]){
    const departure=startEncounter(seed,fromOuter,0,true,'ocean110','auto')
    order(departure,'speed',16)
    assign(departure,fromOuter,120)
    const now=structuredClone(departure)
    navigate(now,arrival)
    for(const long of durations){
      const same=fromOuter?outer:north,other=fromOuter?north:outer
      assign(now,!fromOuter,long)
      const stay=projectHold(now,same).finish??null
      assign(departure,!fromOuter,long)
      assert.equal(stay,projectHold(departure,same).finish??null)
      const diverted=structuredClone(now)
      assert.equal(order(diverted,'divert'),true)
      assert.equal(diverted.goal.hold,12)
      const change=projectHold(diverted,other).finish??null
      rows.push({seed,fromOuter,splitAt,arrival,long,stay,change})
    }
  }
  return rows
}
const rows=seeds.flatMap(probe)
function summarize(routes){
  const count=fn=>routes.filter(fn).length
  const both=routes.filter(r=>r.stay!==null&&r.change!==null)
  return {
    departures:routes.length,
    stayOnly:count(r=>r.stay!==null&&r.change===null),
    changeOnly:count(r=>r.stay===null&&r.change!==null),
    neither:count(r=>r.stay===null&&r.change===null),
    stayFaster:both.filter(r=>r.stay<r.change).length,
    changeFaster:both.filter(r=>r.stay>r.change).length,
    tied:both.filter(r=>r.stay===r.change).length
  }
}
console.log(JSON.stringify({
  scenario:'Open ocean 110, seeds 1–96 with a split, standard auto helm at 16 kn, scheduled traffic. Both initially staffed gates evaluated independently per seed. Actual uses North when Math.imul(seed,0x9e3779b1)<0 and Outer otherwise.',
  definitions:'At Fjord arrival the initially staffed gate changes from 12 s to the long hold. The other becomes 12 s. Stay and change are elapsed finish seconds, null if unavailable. Faster counts include only departures with two viable routes.',
  limitations:'Civilian physical opportunity only. Assumes immediate decision and known service. No other vessels, objectives or subsequent orders.',
  splitSeeds:rows.length/(2*durations.length),
  sweep:durations.map(long=>{
    const plans=rows.filter(r=>r.long===long)
    return {long,actual:summarize(plans.filter(r=>r.fromOuter===(Math.imul(r.seed,0x9e3779b1)>=0))),fromNorth:summarize(plans.filter(r=>!r.fromOuter)),fromOuter:summarize(plans.filter(r=>r.fromOuter))}
  }),
  classicCounterfactualOnly:probe(1987).filter(r=>r.long===120),
  baseline:rows.filter(r=>r.long===120),
  alternative:rows.filter(r=>r.long===210)
},null,2))
