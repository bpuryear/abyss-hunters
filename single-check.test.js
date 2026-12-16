import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {order,sortie,step} from './sim.js'
import {assignWatch,respond} from './combat-watch.js'
import {closingPatch,reviewFrame} from './review.js'
import {breachHistory} from './breach.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'

function begin(seed=1987){
  const state=prepareCrossing(sortie(newTheatre(seed,2),0))
  const breaches=breachHistory()
  breaches.sample(state)
  return {state,inputs:[],review:[reviewFrame(state)],breaches}
}

// Drive a live reference independently of the decoder, in UI event order.
function input({state:s,inputs},key,value){
  record(inputs,s,key,value)
  if(key==='watch')return assignWatch(s,value)
  if(key==='select'){s.battle.selected=value;return}
  const accepted=order(s,key,value)
  if((key==='patch'&&accepted)||(key==='repair'&&s.repairing))respond(s)
  return accepted
}
function until({state:s,review,breaches},time){
  while(s.time<time){
    assert.ok(!s.result)
    const expiry=closingPatch(s)
    step(s)
    respond(s)
    review.push(reviewFrame(s,expiry))
    breaches.sample(s)
  }
}
function roundtrip(run){
  const original=structuredClone(run.state)
  const raw=encodeBattle(run.state,run.inputs)
  assert.equal(typeof raw,'string')
  assert.deepEqual(run.state,original)
  const out=decodeBattle(raw)
  assert.ok(out,'checkpoint rejected at '+original.time+' for seed '+original.battle.c.seed)
  assert.deepEqual(out.state,original)
  assert.deepEqual(out.review,run.review)
  for(const key of ['scars','opened','closed','strength'])
    assert.deepEqual(out.breaches[key],run.breaches[key])
  const before=new Float32Array(27),after=new Float32Array(27)
  run.breaches.profile(before)
  out.breaches.profile(after)
  assert.deepEqual(after,before)
  if(original.time){
    const {contacts,...pose}=out.previousPose
    assert.ok(Array.isArray(contacts))
    assert.deepEqual({...pose,time:original.time-1},out.course.at(-2))
  }else assert.equal(out.previousPose,null)
  assert.ok(Array.isArray(out.course))
  if(original.time>1)assert.ok(out.course.length>0)
  for(const p of out.course){
    const f=run.review[p.time]
    assert.equal(p.x,f.x)
    assert.equal(p.y,f.y)
  }
  return out
}

test('Single save preserves tick zero, fractional helm orders and a same-tick route change',()=>{
  const run=begin(0)
  input(run,'divert')
  input(run,'heading',-55.234567891234)
  input(run,'speed',13)
  const restored=roundtrip(run)
  assert.equal(restored.state.battle.guided,false)
  assert.equal(restored.review[0].alternate,false)
  assert.equal(restored.state.battle.traffic.diverted,true)
  until(restored,12)
  roundtrip(restored)
})

test('watch queued after the current incident waits for the next one, even across two saves',()=>{
  const run=begin()
  until(run,75)
  assert.equal(run.state.battle.lastOwn,75)
  assert.ok(input(run,'watch','pump'))
  const first=roundtrip(run)
  assert.equal(first.state.battle.watchJob,'pump')
  assert.ok(!first.state.battle.pumping)
  for(const r of [run,first]){
    input(r,'select',r.state.contacts.find(c=>c.role==='Traffic').id)
    assert.ok(input(r,'support',0))
    until(r,96)
  }
  const second=roundtrip(first)
  assert.deepEqual(second.state,run.state)
  assert.equal(second.state.battle.support.progress[0],21)
  until(second,159)
  until(run,159)
  assert.deepEqual(second.state,run.state)
  assert.deepEqual(second.review,run.review)
  assert.equal(second.state.battle.pumping,true)
  assert.equal(second.state.battle.watchJob,'hold')
  assert.equal(second.state.repairs,3)
  roundtrip(second)
})

test('manual repair cancels a standing assignment immediately, automatic patch runs once',()=>{
  const r=begin()
  until(r,75)
  input(r,'watch','patch')
  input(r,'priority',1)
  input(r,'repair')
  assert.equal(r.state.battle.watchJob,'hold')
  const restored=roundtrip(r)
  until(restored,135)
  assert.ok(input(restored,'watch','patch'))
  until(restored,159)
  assert.equal(restored.state.battle.patch.remaining,30)
  assert.equal(restored.state.repairs,0)
  const resumed=roundtrip(restored)
  until(resumed,189)
  assert.equal(resumed.state.battle.patch.finished,189)
  roundtrip(resumed)
})

test('deterministic randomized Single replays include the full unsigned seed range endpoints',()=>{
  for(const seed of [...Array(24).keys(),0x80000000,0xffffffff]){
    let n=seed
    const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32)
    const r=begin(seed)
    for(let i=0;i<32;i++){
      until(r,r.state.time+Math.floor(random()*6))
      const options=[['heading',random()*360-180],['speed',Math.floor(random()*29)],
        ['depth',20+Math.floor(random()*20)],['divert'],['guide'],
        ['select',r.state.contacts[Math.floor(random()*r.state.contacts.length)].id]]
      input(r,...options[Math.floor(random()*options.length)])
    }
    const copy=roundtrip(r)
    until(r,160)
    until(copy,160)
    assert.deepEqual(copy.state,r.state)
    assert.deepEqual(copy.review,r.review)
  }
})

test('save refuses unrecorded changes, malformed events and unknown commands',()=>{
  const {state}=begin()
  state.followNotice='transient'
  assert.ok(decodeBattle(encodeBattle(state,[])))
  for(const row of [[1,'depth',50],[0,'unknown',null],[0,'priority',99],
    [0,'watch','unknown'],[0,'select',{}],[0,'heading','90'],[0]]){
    assert.throws(()=>encodeBattle(state,[row]),/did not replay/)
  }
  state.log.unshift('Missing from replay')
  assert.throws(()=>encodeBattle(state,[]),/did not replay/)
})
