import {decodeBattle} from './single-check.js'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {bergenGap,bergenNear,convoyAtOuter} from './traffic.js'
import {comparePassages,passageMarkup} from './passage-review.js'

const crossing=(seed,outer=true)=>startEncounter(seed,outer,0,true,'crossing')

// Discarding the review is Keep course. Only the independent fork accepts.
function review(s){
  const before=structuredClone(s)
  const comparison=comparePassages(s)
  const html=passageMarkup(s,comparison)
  assert.deepEqual(s,before)
  const accepted=structuredClone(before)
  assert.equal(order(accepted,'divert'),true)
  assert.deepEqual(comparison.current.projection,forecast(before))
  assert.deepEqual(comparison.alternate.projection,forecast(accepted))
  assert.equal(comparison.alternate.lane.title,accepted.goal.name)
  assert.equal(comparison.speed,accepted.targetSpeed)
  return {...comparison,accepted,html}
}

test('Keep course preserves W1 and manual speed while accepting clears W1 and sets auto helm',()=>{
  const s=crossing(118,false)
  assert.ok(order(s,'waypoint',[200,350]))
  order(s,'speed',9)
  const {accepted,html,speed}=review(s)
  assert.match(html,/clears W1/)
  assert.ok(s.battle.waypoint)
  assert.equal(s.targetSpeed,9)
  assert.ok(!accepted.battle.waypoint)
  assert.ok(accepted.battle.guided)
  assert.equal(speed,16)
})

test('Keep course preserves a partial hold that switching would reset',()=>{
  const s=crossing(118)
  s.battle.secured=1
  s.x=s.goal.x
  s.y=s.goal.y
  s.speed=s.targetSpeed=0
  for(let i=0;i<4;i++)step(s)
  const {accepted,html,current}=review(s)
  assert.equal(current.entry,'On station')
  assert.equal(s.battle.plan.seconds,4)
  assert.match(html,/resets 4 s held/)
  assert.equal(accepted.battle.plan.seconds,0)
})

test('118 · Bergen crosses the 1800 m warning at 08:46 while a switch still permits entry at 18:41',()=>{
  const s=crossing(118)
  for(let i=0;i<525;i++)step(s)
  assert.ok(bergenGap(s)>1800)
  assert.equal(bergenNear(s),false)
  assert.doesNotMatch(comparePassages(s).current.lane.text,/Bergen/)
  step(s)
  assert.equal(s.time,526)
  const v=s.battle.convoy.members.find(v=>v.name==='Bergen')
  const gap=Math.hypot(v.x-s.goal.x,v.y-s.goal.y)-s.goal.radius
  assert.equal(bergenGap(s),gap)
  assert.equal(bergenNear(s),true)
  assert.equal(convoyAtOuter(s),undefined)
  const {current,alternate}=review(s)
  assert.match(current.lane.text,/Clear now · Bergen approaching/)
  assert.equal(current.lane.detail,'1800 m from the circle edge')
  assert.ok(!current.lane.closed)
  assert.equal(alternate.entry,'18:41')
  assert.match(passageMarkup(s,comparePassages(s)),/2 min 55 s later/)
  assert.equal(alternate.late,false)
})

test('145 · when Bergen occupies Outer at 15:42, switching misses the limit',()=>{
  const s=crossing(145)
  for(let i=0;i<942;i++)step(s)
  assert.equal(convoyAtOuter(s)?.name,'Bergen')
  const {current,alternate,html}=review(s)
  assert.equal(current.entry,'On station')
  assert.ok(current.lane.closed)
  assert.equal(current.late,false)
  assert.equal(alternate.projection.arrival,undefined)
  assert.equal(alternate.entry,'No entry')
  assert.match(html,/No entry by 22:00 if switched/)
})

test('ordinary zero-hold changes skip review, results and repairs block review',()=>{
  assert.equal(comparePassages(startEncounter(118,true,0,true,'ocean')),undefined)
  const s=crossing(118)
  s.repairing=true
  assert.equal(comparePassages(s),undefined)
  s.repairing=false
  s.result='loss'
  assert.equal(comparePassages(s),undefined)
})

test('a manual course missing North does not imply insufficient time',()=>{
  const {current,html}=review(crossing(1987,false))
  assert.equal(current.entry,'No entry')
  assert.match(html,/Manual course/)
  assert.doesNotMatch(html,/Too late/)
})

test('being on station with W1 active still counts the final eleven hold ticks',()=>{
  const s=crossing(118)
  s.time=1309
  s.battle.secured=1
  s.battle.plan.seconds=1
  s.x=s.goal.x
  s.y=s.goal.y
  s.speed=s.targetSpeed=0
  order(s,'waypoint',[0,0])
  assert.ok(s.battle.waypoint)
  const {current}=review(s)
  assert.equal(current.entry,'On station')
  assert.equal(current.late,false)
  for(let i=0;i<11;i++)step(s)
  assert.equal(s.result,'win')
})

test('145 · separate traffic movement, occupancy and objective eligibility at both edges',()=>{
  const s=crossing(145)
  while(!s.result&&s.time<941)step(s)
  const before=review(s).current
  assert.match(before.lane.text,/Bergen approaching/)
  assert.equal(before.lane.detail,'Less than 1 m from the circle edge')
  assert.equal(before.hold,'Hold locked')
  step(s)
  const occupied=review(s).current
  assert.equal(occupied.lane.closed,true)
  assert.equal(occupied.hold,'Hold locked')
  while(!s.result&&s.time<967)step(s)
  const after=review(s).current
  assert.match(after.lane.text,/Bergen moving away/)
  assert.equal(after.lane.detail,before.lane.detail)
  assert.equal(after.hold,'Hold locked')
})

test('eligible hold restarts after traffic leaves and counts exactly twelve clear ticks',()=>{
  const s=crossing(145)
  for(let i=0;i<938;i++)step(s)
  // Isolate the hold rule with a synthetic completed first objective.
  s.battle.secured=1
  const unattended=structuredClone(s)
  order(s,'pump')
  while(!s.result&&s.time<941)step(s)
  assert.equal(review(s).current.hold,'Hold 3/12 s')
  step(s)
  assert.equal(s.battle.plan.seconds,0)
  assert.equal(review(s).current.hold,'Hold blocked')
  while(!s.result&&s.time<967)step(s)
  assert.equal(review(s).current.hold,'Hold 1/12 s')
  for(let n=0;n<11;n++)step(s)
  for(let i=0;i<40&&!unattended.result;i++)step(unattended)
  assert.equal(unattended.time,975)
  assert.equal(unattended.result,'loss')
  assert.equal(unattended.battle.plan.seconds,8)
  assert.equal(s.time,978)
  assert.equal(s.result,'win')
})

test('an active open-ocean hold compares the real next four ticks without changing orders',()=>{
  const {state:s}=decodeBattle(readFileSync(new URL('./docs/evidence/core86/hold.txt',import.meta.url),'utf8'))
  const {accepted,current,alternate,html}=review(s)
  assert.equal(current.finish,980)
  assert.equal(accepted.battle.plan.seconds,0)
  assert.equal(accepted.targetSpeed,16)
  assert.equal(Math.round(accepted.targetHeading),286)
  assert.equal(alternate.schedule.unknown,false)
  assert.equal(alternate.noWindow,true)
  assert.doesNotMatch(html,/convoy/i)
  assert.match(html,/resets 8 s held.*4 s left/)
  assert.match(html,/286°.*16 kn/)
  assert.equal(comparePassages(accepted),undefined)
  while(!s.result)step(s)
  assert.equal(s.time,current.finish)
  assert.equal(s.result,'win')
})

test('coastal drill compares both directions only during a single battle hold',()=>{
  for(const outer of [true,false]){
    const s=startEncounter(1987,outer)
    s.battle.secured=1
    s.x=s.goal.x;s.y=s.goal.y;s.speed=s.targetSpeed=0
    for(let i=0;i<3;i++)step(s)
    const {html,current,alternate}=review(s)
    assert.equal(current.finish,12)
    assert.equal(alternate.schedule.unknown,false)
    assert.doesNotMatch(html,/convoy/i)
    s.single=false
    assert.equal(comparePassages(s),undefined)
  }
})

test('manual Sealed return can preview Auto without changing the passage or committing the helm',()=>{
  const s=startEncounter(63,false,0,true,'ocean112')
  assert.equal(comparePassages(s)?.auto,undefined)
  while(s.time<332)step(s)
  const {current,alternate,auto,html}=review(s)
  assert.ok(current.noWindow&&alternate.noWindow)
  assert.equal(auto.finish,1256)
  assert.equal(auto.speed,16)
  assert.equal(auto.revised.hold,210)
  assert.equal(auto.revised.finish,undefined)
  assert.match(html,/Auto to North · 16 kn/)
  assert.match(html,/If ordered · Hold ends 20:56/)
  assert.match(html,/If transferred · no full hold/)
  order(s,'guide')
  assert.deepEqual(auto.projection,forecast(s))
  assert.equal(auto.lane.title,s.goal.name)
  assert.equal(comparePassages(s).auto,undefined)
})

test('same-lane Auto preserves faster speed orders and distinguishes entry from a full hold',()=>{
  const s=startEncounter(12,false,0,true,'ocean112')
  while(s.time<332)step(s)
  const {auto,html}=review(s)
  assert.ok(auto.eta&&auto.noWindow)
  assert.match(html,/If ordered · No full hold/)
  order(s,'speed',19)
  const next=review(s).auto
  assert.equal(next.speed,19)
  order(s,'guide')
  assert.deepEqual(next.projection,forecast(s))
})

test('route sheet exposes the second closure without hover and describes the return clock',()=>{
  const s=startEncounter(0,false,0,true,'ocean112','auto')
  s.battle.sweep={lane:'main',enter:30,clear:60}
  const comparison=comparePassages(s)
  const text=options=>passageMarkup(s,comparison,options).replace(/<[^>]+>/g,' ')
  assert.match(text(),/Tern inbound · 00:30–01:00/)
  assert.match(text(),/Transit · 13:01–14:47/)
  assert.match(text(),/Esc keeps paused/)
  assert.match(text({paused:false,rate:4}),/Esc resumes 4×/)
  assert.match(text({paused:false,seeking:true,rate:32}),/Esc resumes Next event/)
})

test('forecast flags a convoy interrupting the hold and respects the inclusive entry tick',()=>{
  const s=startEncounter(15,true,0,true,'ocean112','auto')
  for(let t=0;t<630;t++)step(s)
  const comparison=comparePassages(s)
  const {current}=comparison
  assert.equal(current.entry,'16:45')
  assert.equal(current.required,12)
  const window=current.schedule.windows.find(w=>w.source==='Convoy')
  assert.equal(window.start,1010)
  assert.match(passageMarkup(s,comparison),/Convoy during hold/)
  window.start=s.time+current.eta+current.required-1
  assert.match(passageMarkup(s,comparison),/Convoy during hold/)
  window.start++
  assert.doesNotMatch(passageMarkup(s,comparison),/Convoy during hold/)
})
