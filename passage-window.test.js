import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {holdWindow,civilianWindow,passageWindows} from './passage-window.js'

function crossing(seed,t=0,outer=true){
  const s=startEncounter(seed,outer,0,true,'crossing')
  while(s.time<t&&!s.result)step(s)
  assert.equal(s.time,t)
  return s
}

test('97 · a pre-arrival crossing allows a hold if eligible, and new reports update the window',()=>{
  const s=crossing(97,389)
  const before=structuredClone(s)
  const result=comparePassages(s)
  assert.deepEqual(s,before)
  const {current,alternate}=result
  assert.deepEqual(current.schedule.windows,[{start:760,end:878,source:'Convoy'}])
  assert.equal(current.finish,957)
  assert.equal(alternate.finish,972)
  assert.equal(current.hold,'Hold locked')
  assert.match(passageMarkup(s,result),/Hold locked until objective complete/)
  while(s.time<760)step(s)
  assert.equal(comparePassages(s).current.lane.closed,true)
  while(s.time<878)step(s)
  assert.deepEqual(comparePassages(s).current.schedule.windows,[])
})

test('118 · entry overlaps the forecast. The first clear tick counts toward a fresh hold',()=>{
  const s=crossing(118,526)
  const {current}=comparePassages(s)
  assert.equal(current.eta+526,946)
  assert.equal(current.schedule.windows[0].end,994)
  assert.equal(current.finish,1005)
})

test('197 · a close pass can stay outside, and an earlier approach gives no promise',()=>{
  const s=crossing(197,360)
  assert.equal(comparePassages(s).current.schedule.unknown,true)
  assert.equal(comparePassages(s).current.finish,undefined)
  step(s)
  const plan=comparePassages(s)
  assert.deepEqual(plan.current.schedule.windows,[])
  assert.match(passageMarkup(s,plan),/No convoy crossing expected/)
})

test('163 · after an unforeseen yield the old crossing estimate is withdrawn',()=>{
  const s=crossing(163,366)
  assert.equal(comparePassages(s).current.schedule.windows[0].start,775)
  for(let i=0;i<14;i++)step(s)
  const {current}=comparePassages(s)
  assert.equal(current.schedule.unknown,true)
  assert.equal(current.finish,undefined)
})

test('civilian outlook reads neither future disruption timing nor hidden ship state',()=>{
  const s=crossing(97,389)
  const hidden=()=>assert.fail('private forecast input')
  for(const key of ['delay','service','history'])Object.defineProperty(s.battle.convoy,key,{get:hidden})
  Object.defineProperty(s,'contacts',{get:hidden})
  assert.equal(civilianWindow(s).windows[0].start,760)
})

test('W1 does not hide an earlier physical crossing or its possible hold',()=>{
  const s=crossing(118,0,false)
  s.battle.secured=1
  s.x=s.goal.x-s.goal.radius-1
  s.y=s.goal.y
  s.speed=s.targetSpeed=16
  s.heading=s.targetHeading=90
  s.deadline=40
  assert.ok(order(s,'waypoint',[Math.round(s.goal.x+800),Math.round(s.goal.y)]))
  const {current}=comparePassages(s)
  assert.equal(current.projection.arrival,undefined)
  assert.equal(current.entry,'00:01')
  assert.equal(current.finish,12)
  for(let i=0;i<12;i++)step(s)
  assert.equal(s.result,'win')
})

test('leaving on the last tick breaks a partial hold even if civilian timing is unknown',()=>{
  for(const outer of [true,false]){
    const s=crossing(118,0,outer)
    s.battle.secured=1
    s.battle.guided=false
    s.battle.plan.seconds=11
    s.deadline=1
    s.x=s.goal.x+s.goal.radius-.1
    s.y=s.goal.y
    s.heading=s.targetHeading=90
    s.speed=s.targetSpeed=9
    const review=comparePassages(s)
    assert.ok(review.current.noWindow)
    assert.match(passageMarkup(s,review),/No full hold on this course/)
    step(s)
    assert.equal(s.result,'loss')
  }
})

test('two disjoint closures break partial holds and a finish at the deadline counts',()=>{
  const s=crossing(118,0,false)
  s.battle.secured=1
  s.battle.plan.seconds=8
  Object.assign(s.battle.traffic,{closes:4,opens:9})
  s.battle.sweep={lane:'main',enter:19,clear:22}
  const schedule=passageWindows(s)
  assert.equal(schedule.windows.length,2)
  assert.equal(holdWindow(s,new Uint8Array(33).fill(1),schedule),undefined)
  assert.equal(holdWindow(s,new Uint8Array(34).fill(1),schedule),33)
})

test('145 · the available traffic window outlasts the boat under current flooding',()=>{
  const s=crossing(145,942)
  const review=comparePassages(s)
  assert.equal(review.lossAt,975)
  assert.equal(review.current.finish,978)
  assert.match(passageMarkup(s,review),/loss at 16:15.*current orders[\s\S]*Hold after hull loss · 16:18/)
  while(!s.result)step(s)
  assert.equal(s.time,review.lossAt)
  assert.equal(s.result,'loss')
})
