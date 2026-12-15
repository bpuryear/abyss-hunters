// Run node tools/entry141.mjs. The clock of interest is first physical
// entry, independent of subsequent traffic, pilot transfers and hold credit.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {pilotOutlook} from '../station-review.js'
import {select,staffed} from './north123.mjs'

const source='docs/evidence/core140/check.json'
const {rows}=JSON.parse(readFileSync(new URL('../'+source,import.meta.url)))
assert.equal(rows.length,58)
assert.equal(new Set(rows.map(r=>r.seed)).size,58)
const speeds=[14,16,18,20,24,28]
const stats=Object.fromEntries(speeds.map(kn=>[kn,{cases:0,entered:0,noEntry:0,wrongNow:0,wrongLater:0}]))
const examples=[]
let cases=0,mismatches=0

function advance(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.ok(!s.result&&s.time===time)
}
function firstEntry(start,outer,kn){
  const s=structuredClone(start)
  if(!!s.battle.traffic.diverted!==outer)assert.equal(order(s,'divert'),true)
  if(!s.battle.guided)order(s,'guide')
  order(s,'speed',kn)
  assert.equal(s.targetSpeed,kn)
  assert.equal(s.battle.guided,true)
  const {x,y,radius}=s.goal
  while(!s.result&&s.time<s.deadline){
    step(s)
    if(Math.hypot(s.x-x,s.y-y)<=radius)return s.time
  }
}
for(const {seed,initial} of rows){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(staffed(s),initial)
  select(s,initial)
  advance(s,60)
  order(s,'speed',0)
  advance(s,180)
  const snapshot=structuredClone(s)
  const boarded=structuredClone(s)
  assert.equal(order(boarded,'takePilot'),true)
  advance(boarded,315)
  assert.equal(boarded.battle.duty.boarding,'aboard')
  for(const outer of [false,true])for(const kn of speeds){
    const hold=s.battle.traffic[outer?'alternate':'main'].hold
    const view=pilotOutlook(s,outer,kn)
    const group=stats[kn]
    for(const arm of ['now','later']){
      const immediate=arm==='now'
      const expected=view[arm]===undefined?undefined:view[arm]-(immediate?hold:12)+1
      const actual=firstEntry(immediate?s:boarded,outer,kn)
      cases++
      group.cases++
      group[actual===undefined?'noEntry':'entered']++
      if(actual!==expected){
        mismatches++
        group[immediate?'wrongNow':'wrongLater']++
        if(examples.length<10)examples.push({seed,outer,kn,arm,expected:expected??null,actual:actual??null})
      }
    }
  }
  assert.deepEqual(s,snapshot)
}
assert.equal(cases,1392)
console.log(JSON.stringify({source,watches:rows.length,cases,mismatches,stats,examples},null,2))
assert.equal(mismatches,0)
