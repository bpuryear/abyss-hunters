import test from 'node:test'
import assert from 'node:assert/strict'
import {sortie,step,order} from './sim.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {breachRisk,breach,integrity,setWater} from './integrity.js'
import {reviewFrame,returnState,outcomeLine,reviewMarkup} from './review.js'
import {coursePlot} from './course-plot.js'

const start=()=>prepareCrossing(sortie(newTheatre(1987,2),0))

test('post-action chart preserves the incident before a fatal flood and cannot change play',()=>{
  const s=start(),frames=[reviewFrame(s)]
  while(!s.result){
    step(s)
    frames.push(reviewFrame(s))
  }
  const before=structuredClone(s)
  assert.deepEqual(frames.filter(f=>f.incident).map(f=>f.time),[75,159,243])
  assert.equal(frames[76].water,'<1')
  assert.equal(frames[76].trend,'Rising')
  assert.equal(frames.at(-1).water,100)
  assert.equal(frames.at(-1).trend,'Lost')
  assert.match(outcomeLine(s,frames),/Helm breach.*55% at 04:02/)
  const first=coursePlot(frames,0),last=coursePlot(frames,243)
  assert.notEqual(first,last)
  for(const svg of [first,last,coursePlot(frames.slice(0,1),0)]){
    assert.doesNotMatch(svg,/NaN|Infinity|undefined/)
    assert.match(svg,/viewBox="0 0 420 246"/)
  }
  assert.deepEqual(s,before)
})

test('review keeps the exact 29% boundary and the flow at the time of each reading',()=>{
  const s=start()
  s.battle.own.drive=1
  setWater(s.battle.own,174)
  const before=reviewFrame(s)
  assert.ok(order(s,'pump'))
  const after=reviewFrame(s)
  assert.equal(before.water,29)
  assert.equal(after.water,29)
  assert.equal(before.trend,'Rising')
  assert.equal(after.trend,'Falling')
})

test('review distinguishes dry compartments from an open leak held at zero by pumps',()=>{
  const s=start()
  const dry=reviewFrame(s)
  for(let i=0;i<76;i++)step(s)
  assert.ok(order(s,'pump'))
  step(s)
  const held=reviewFrame(s)
  assert.equal(dry.water,0)
  assert.equal(held.water,0)
  assert.equal(dry.trend,'Dry')
  assert.equal(held.trend,'Holding')
})

test('a return circle has no credit before the primary objective, including at expiry',()=>{
  const s=start()
  order(s,'guide')
  while(!s.result){
    if(s.time===75)order(s,'patch')
    if(s.time===159)order(s,'repair')
    if(s.time===219)order(s,'speed',16)
    step(s)
  }
  assert.equal(s.time,s.deadline)
  assert.ok(s.hull)
  assert.equal(returnState(s),'Locked')
  assert.match(outcomeLine(s,[reviewFrame(s)]),/remained incomplete/)
})

test('review separates the chosen passage from earlier progress on another passage',()=>{
  const s=start(),b=s.battle
  b.secured=1
  s.time=9
  s.x=s.goal.x;s.y=s.goal.y
  b.plan.seconds=8
  const first=reviewFrame(s)
  assert.equal(first.passage,'8/12 s')
  b.traffic.diverted=true
  s.goal=b.traffic.alternate
  b.plan.seconds=0
  const second=reviewFrame(s)
  assert.match(reviewMarkup(s,[first,second]),/Best hold · 0\/12 s/)
  assert.match(outcomeLine(s,[first,second]),/outside/)
  b.plan.seconds=12
  s.result='win'
  s.x=s.goal.x;s.y=s.goal.y
  assert.match(outcomeLine(s,[reviewFrame(s)]),/Mission complete.*Outer reach.*12/)
})

test('breach warning matches immediate flooding across all compartment states',()=>{
  for(let drive=0;drive<3;drive++)for(let helm=0;helm<3;helm++)for(let trim=0;trim<3;trim++){
    for(const water of [0,1,119,120,121,599]){
      const m={...integrity(),drive,helm,trim,water}
      for(const rng of [0,.5,.99]){
        const copy={...m}
        breach(copy,rng)
        assert.equal(breachRisk(m),copy.water===600)
      }
    }
  }
})
