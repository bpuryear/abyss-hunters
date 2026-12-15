// node tools/speed141.mjs > /tmp/speed141.json
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {pilotOutlook} from '../pilot-outlook.js'
import {select,staffed} from './north123.mjs'

const source='docs/evidence/core140/check.json'
const {rows}=JSON.parse(readFileSync(new URL('../'+source,import.meta.url)))
assert.equal(rows.length,58)
assert.equal(new Set(rows.map(r=>r.seed)).size,58)

function advance(s,end){
  while(!s.result&&s.time<end)step(s)
  assert.equal(s.time,end)
  assert.ok(!s.result)
}

function prepare({seed,initial}){
  const leave=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(staffed(leave),initial)
  select(leave,initial)
  advance(leave,60)
  order(leave,'speed',0)
  advance(leave,180)
  const pilot=structuredClone(leave)
  assert.ok(order(pilot,'takePilot'))
  advance(pilot,315)
  assert.equal(pilot.battle.duty.boarding,'aboard')
  return {leave,pilot}
}

function run(start,lane,kn,archived){
  const s=structuredClone(start)
  select(s,lane)
  order(s,'speed',kn)
  assert.equal(s.targetSpeed,kn)
  while(!s.result&&s.time<s.deadline)step(s)
  assert.ok(['win','loss'].includes(s.result))
  assert.equal(s.battle.traffic.diverted?'outer':'north',lane)
  if(kn===16){
    assert.equal(s.result,archived.result)
    assert.equal(s.time,archived.time)
    assert.equal(s.goal.hold,archived.required)
    assert.equal(s.battle.plan.seconds,archived.credit)
    assert.equal(s.battle.transfer?.time??null,archived.transfer)
  }
  return {win:s.result==='win',trips:s.battle.drive.trips-start.battle.drive.trips}
}

const starts=rows.map(prepare)
const counts=()=>({estimatedChoice:0,north:0,outer:0,trips:0,trippedRuns:0})
function sample(kn){
  const tally={kn,leave:counts(),pilot:counts(),both:0,onlyBoard:0,onlyLeave:0,neither:0}
  for(const [i,pair] of starts.entries()){
    const any={}
    const north=pilotOutlook(pair.leave,false,kn),outer=pilotOutlook(pair.leave,true,kn)
    for(const arm of ['leave','pilot']){
      const key=arm==='leave'?'now':'later'
      const pick=(north[key]??Infinity)<=(outer[key]??Infinity)?'north':'outer'
      for(const lane of ['north','outer']){
        const {win,trips}=run(pair[arm],lane,kn,rows[i][arm][lane])
        if(win){
          if(lane===pick)tally[arm].estimatedChoice++
          any[arm]=true
          tally[arm][lane]++
        }
        tally[arm].trips+=trips
        if(trips)tally[arm].trippedRuns++
      }
    }
    tally[any.leave?(any.pilot?'both':'onlyLeave'):(any.pilot?'onlyBoard':'neither')]++
  }
  return tally
}

console.log(JSON.stringify({source,relief:rows.length,
  method:'Auto at 16 kn to the initial short lane, stopped from 01:00. At 03:00 leave or board until 05:15. One speed order at departure. Auto braking and drive cooldown remain active. North and Outer count wins. EstimatedChoice uses the earlier displayed finish, prioritizing an arrival over no entry and North on ties. Trips and trippedRuns combine both lanes per arm. Both, onlyBoard, onlyLeave and neither count scenarios with at least one winning lane per arm in hindsight.',
  speeds:[14,16,18,20,24,28].map(sample)},null,2))
