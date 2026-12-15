import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {encodeBattle,decodeBattle,retryAt} from './single-check.js'
import {reviewFrame,reviewMarkup,outcomeLine} from './review.js'
import {eventReadout} from './watch-line.js'
const start=(id=6)=>startEncounter(id,false,0,true,'kelda147','auto')
function run(s,time=s.deadline){
  while(!s.result&&s.time<time)step(s)
  return s
}
test('Kelda can deliver, resume after waiting, or abandon a delayed delivery independently',()=>{
  const a=start(),b=start(),c=start()
  b.battle.convoy.service=0
  assert.ok(order(c,'withdraw'))
  const early=reviewFrame(a)
  run(a,256)
  assert.equal(a.battle.cargo.state,'Waiting')
  assert.equal(early.cargo,'Inbound')
  assert.equal(eventReadout(a).cargo,true)
  assert.equal(order(a,'fileDiversion'),false)
  for(const s of [a,b,c])run(s,670)
  assert.equal(a.battle.cargo.state,'Diverted')
  assert.deepEqual(a.battle.cargo,c.battle.cargo)
  assert.equal(b.battle.cargo.state,'Delivered')
  assert.equal(order(b,'fileDiversion'),false)
  assert.equal(order(c,'fileDiversion'),false)
  const d=run(start(1),345)
  assert.equal(d.battle.cargo.state,'Resumed')
  run(d,660)
  assert.equal(d.battle.cargo.state,'Delivered')
  assert.equal(d.contacts.find(v=>v.name==='Kelda').speed,0)
  assert.equal(a.contacts.find(v=>v.name==='Kelda').heading,185)
})
test('filing commits support once and retry on the order second restores both choices',()=>{
  const s=run(start(),395)
  const inputs=[[0,'kelda147',0,'auto'],[395,'fileDiversion',null]]
  const prior=reviewFrame(s)
  assert.equal(s.battle.cargo.state,'Diverted')
  assert.ok(order(s,'fileDiversion'))
  assert.equal(s.battle.support.left,30)
  assert.equal(order(s,'fileDiversion'),false)
  assert.equal(order(s,'withdraw'),false)
  const raw=encodeBattle(s,inputs)
  assert.equal(JSON.parse(raw)[0],17)
  assert.deepEqual(decodeBattle(raw).state,s)
  assert.throws(()=>encodeBattle(s,inputs.concat([inputs.at(-1)])))
  assert.throws(()=>encodeBattle(s,[inputs[0],[395,'fileDiversion',1]]))
  const after=reviewFrame(run(s,396))
  run(s)
  assert.equal(s.result,'win')
  assert.equal(s.time,739)
  const frames=[prior,after,reviewFrame(s)]
  assert.match(outcomeLine(s,frames),/Diversion filed at 06:35/)
  assert.match(reviewMarkup(s,frames),/Diverted · 06:35/)
  assert.equal(retryAt(s,inputs,after).state.battle.support.left,30)
  const alternative=retryAt(s,inputs,prior).state
  assert.equal(alternative.battle.support.left,60)
  assert.ok(order(alternative,'withdraw'))
  run(alternative)
  assert.equal(alternative.result,'loss')
  assert.equal(alternative.battle.returned,true)
  assert.equal(alternative.time,s.time)
})
test('no overdraw or interruption of active support, no changes to v16 journals',()=>{
  const s=run(start(),395)
  assert.ok(order(s,'support',2))
  assert.equal(order(s,'fileDiversion'),false)
  assert.ok(order(s,'support',-1))
  s.battle.support.left=29
  assert.equal(order(s,'fileDiversion'),false)
  const raw='[16,8,480,[[0,"kelda145",0,"auto"]],1395867700]'
  const saved=decodeBattle(raw)
  assert.equal(saved.state.battle.cargo,undefined)
  assert.equal(order(saved.state,'fileDiversion'),false)
  assert.equal(encodeBattle(saved.state,saved.inputs),raw)
})
