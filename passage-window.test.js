import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {holdWindow,civilianWindow,passageWindows,yieldNearOuter,resumedOutlook} from './passage-window.js'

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
  assert.match(passageMarkup(s,plan),/Convoy forecast · stays outside/)
})

test('163 · public transit reservation delays entry and an active yield suspends the estimate',()=>{
  const s=crossing(163,366)
  const estimated=comparePassages(s).current.schedule
  assert.deepEqual(estimated.delay,{name:'Fjord',start:380})
  assert.deepEqual(estimated.windows,[{start:804,end:870,source:'Convoy'}])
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

test('163 · review returns exactly once after the yield, and live passage times agree with the timetable',()=>{
  const s=crossing(163,366)
  const preview=civilianWindow(s)
  const stops=[]
  let entry,clear
  while(!s.result&&s.time<871){
    const previous=yieldNearOuter(s)
    step(s)
    const message=resumedOutlook(s,previous)
    if(message){
      stops.push([s.time,message])
      assert.deepEqual(civilianWindow(s).windows,preview.windows)
      assert.equal(order(s,'pump'),true)
    }
    const gate=s.battle.traffic.alternate
    const occupied=s.battle.convoy.members.some(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
    if(occupied)entry??=s.time
    else if(entry)clear??=s.time
  }
  assert.deepEqual(stops,[[414,'Fjord finished yielding · Compare routes']])
  assert.equal(s.time,871)
  assert.deepEqual(preview.windows,[{start:entry,end:clear,source:'Convoy'}])
})

test('delays outside the approach and other ongoing interruptions do not announce a fresh estimate',()=>{
  const s=crossing(163)
  const [first]=s.battle.convoy.members
  first.job='Yielding'
  assert.equal(yieldNearOuter(s),undefined)
  assert.equal(resumedOutlook(s,'Fjord'),undefined)
  const near=crossing(163,380)
  const previous=yieldNearOuter(near)
  assert.equal(previous,'Fjord')
  near.battle.convoy.members[0].job='Under way'
  for(const job of ['Yielding','Engine trouble','Matching pace']){
    near.battle.convoy.members[1].job=job
    assert.equal(resumedOutlook(near,previous),undefined)
    assert.equal(civilianWindow(near).uncertain,true)
  }
})

test('163 · compare three orders without committing, then replay each through the restart',()=>{
  const s=crossing(163,366)
  const before=structuredClone(s)
  const plan=comparePassages(s)
  const html=passageMarkup(s,plan)
  assert.deepEqual(s,before)
  assert.equal(html.match(/data-act="reviewCrew"/g)?.length,1)
  assert.match(html,/reset 16 kn at 07:06/)
  assert.equal(plan.lossAt,915)
  assert.deepEqual(plan.crew.map(r=>[r.label,r.water,r.entry,r.finish]),[
    ['Keep','18%','No entry',undefined],['Pump','0%','No entry',undefined],['Repair','0%','16:26',997]])
  for(const row of plan.crew){
    const branch=structuredClone(s)
    if(row.label!=='Keep')order(branch,row.label.toLowerCase())
    for(let i=0;i<60;i++)step(branch)
    assert.equal(Math.floor(branch.battle.own.water/6)+'%',row.water)
    if(row.label==='Repair'){
      assert.equal(branch.targetSpeed,0)
      order(branch,'speed',s.targetSpeed)
    }
    assert.equal(comparePassages(branch).current.entry,row.entry)
  }
})

test('8 · a leak can sink the boat beyond the one-minute water sample and before the hold',()=>{
  const s=crossing(8,789)
  const review=comparePassages(s)
  assert.equal(review.lossAt,970)
  assert.equal(review.current.finish,992)
  assert.match(passageMarkup(s,review),/Hold after hull loss · 16:32/)
})

test('145 · a repair can fail inside one minute even when the theoretical hold ends sooner',()=>{
  const s=crossing(145,967)
  const review=comparePassages(s)
  assert.deepEqual(review.crew.map(r=>r.lossAt),[975,undefined,991])
  assert.match(passageMarkup(s,review),/Loss 16:31<\/td><td>Inside<\/td><td>16:19/)
  order(s,'pump')
  s.repairs=0
  const before=structuredClone(s)
  const next=comparePassages(s)
  assert.deepEqual(next.crew.map(r=>[r.label,r.water]),[['Pumping','96%'],['Pumps off',undefined]])
  assert.deepEqual(s,before)
  assert.match(passageMarkup(s,next),/No kits/)
})

test('crew comparison respects the deadline, existing work and undamaged boats',()=>{
  const s=crossing(163,366)
  s.deadline=s.time+25
  assert.match(passageMarkup(s,comparePassages(s)),/Water \+25s[\s\S]*Repair exceeds limit/)
  s.battle.patch={remaining:12,key:'drive'}
  assert.deepEqual(comparePassages(s).crew,[])
  assert.doesNotMatch(passageMarkup(s,comparePassages(s)),/reviewCrew/)
  assert.deepEqual(comparePassages(crossing(163)).crew,[])
})
