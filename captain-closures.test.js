import test from 'node:test'
import {passageFrame} from './chart-frame.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain} from './captain-save.js'
import {record} from './single-check.js'
import {respond} from './combat-watch.js'
import {startCareerPatrol} from './captain-patrol.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {comparePassages,guideReturn,passageMarkup} from './passage-review.js'

function until(s,time){
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
}

function review(s,posted=true){
  const before=structuredClone(s)
  const routes=comparePassages(s)
  const html=passageMarkup(s,routes)
  assert.deepEqual(s,before)
  const {current,alternate}=routes
  const [east,west]=s.battle.traffic.diverted?[alternate,current]:[current,alternate]
  const windows=route=>route.schedule.windows.filter(w=>w.source==='North Haven')
  const offset=s.battle.career?.ferry?86400:0
  assert.deepEqual(windows(west),[])
  assert.deepEqual(windows(east).map(w=>[w.start,w.end]),posted?[[offset+1800,offset+2100]]:[])
  assert.equal(html.includes('North Haven · 06:30–06:35 UTC'),posted)
  return {east,west,html}
}

function stopped(mission='explore'){
  const s=startCareerPatrol(mission,false,7,false,true)
  order(s,'speed',0)
  until(s,1787)
  return s
}

function station(s){
  Object.assign(s,{x:s.goal.x,y:s.goal.y})
}

test('East can complete a hold one tick before North Haven closes',()=>{
  const s=stopped()
  station(s)
  until(s,1798)
  const {east,html}=review(s)
  assert.match(html,/1 s left if you stay/)
  assert.equal(east.finish,1799)
  step(s)
  assert.equal(s.time,east.finish)
  assert.equal(s.result,'win')
})

for(const offset of [0,86400])test('North Haven resets East on 19 June from departure '+(offset?1:2),()=>{
  const s=stopped(offset?'free':'explore')
  if(offset){
    s.deadline=172800
    s.time+=offset
  }
  step(s)
  station(s)
  until(s,offset+1799)
  assert.equal(s.battle.plan.seconds,11)
  const {east,html}=review(s)
  assert.doesNotMatch(html,/1 s left if you stay/)
  assert.match(html,/Holds reset/i)
  assert.equal(east.finish,offset+2111)
  for(const time of [1800,2099,2100]){
    until(s,offset+time)
    assert.equal(s.battle.plan.seconds,time===2100?1:0)
    const check=review(s,time<2100)
    assert.equal(!!check.east.lane.closed,time<2100)
    assert.equal(check.east.finish,east.finish)
  }
  until(s,east.finish)
  assert.equal(s.result,'win')
})

test('East as the other exit waits through North Haven while West can return',()=>{
  const s=stopped()
  assert.ok(order(s,'selectExit'))
  const alternative=structuredClone(s)
  station(s)
  until(s,1799)
  const {west}=review(s)
  assert.equal(west.finish,1787+s.goal.hold)
  until(s,west.finish)
  assert.equal(s.result,'win')

  until(alternative,1799)
  const {x,y}=alternative.battle.traffic.main
  Object.assign(alternative,{x,y})
  const {east}=review(alternative)
  assert.equal(east.finish,2111)
  assert.ok(order(alternative,'selectExit'))
  until(alternative,east.finish)
  assert.equal(alternative.result,'win')
})

test('No North Haven forecast on 18 June, archived patrols or standalone operations',()=>{
  const archived=startCareerPatrol('explore')
  archived.battle.career.legacy=true
  const single=startEncounter(7,false,0,true,'ocean207-2','manual')
  for(const s of [startCareerPatrol('free'),archived,single]){
    s.time=1800
    review(s,false)
  }
})

const {port}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-history/report.json',import.meta.url)))
for(const depart of [1800,1850])test('West survey return across the statement bulletin · guide at '+depart,()=>{
  let raw=port
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(store).career,'survey')
  const s=startCareerPatrol('survey',false,8,true)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function helm(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function advance(state,to){
    while(!state.result&&state.time<to){step(state);respond(state)}
    assert.equal(state.time,to)
  }
  helm('heading',22)
  advance(s,480)
  helm('speed',0)
  advance(s,depart)
  helm('selectExit')
  helm('guide')
  advance(s,2399)
  assert.equal(s.goal.name,'West exit')
  assert.ok(saveCaptain(career,s,inputs,port,store).ok)
  const restored=loadCaptain(store).replay.state
  function checkAt(time){
    advance(s,time)
    advance(restored,time)
    assert.deepEqual(restored,s)
    const comparison=review(restored,false)
    assert.deepEqual(comparison,review(s,false))
    return comparison
  }
  const early=depart===1800
  const before=checkAt(2399)
  assert.match(before.html,/Elapsed 39:59 · Current conditions/)
  assert.doesNotMatch(before.html,/statement|ceasefire|Reykjavík|1440:00|06:45 UTC|spare|s late\b|44:59/i)
  assert.equal(before.west.finish,early?2677:2725)
  assert.match(before.html,early?/Estimated finish 06:44:37 UTC/:/Estimated finish 06:45:25 UTC/)

  const after=checkAt(2400)
  assert.match(after.html,/Reykjavík statement expected 06:45 UTC · 05:00/)
  assert.doesNotMatch(after.html,/Estimated finish|Current conditions|1440:00|ceasefire/i)
  assert.equal(after.west.finish,early?2677:undefined)
  assert.match(after.html,early?/Hold ends 44:37 · 22 s spare/:/Hold at least 26 s late/)

  for(const state of [s,restored]){
    advance(state,early?2677:2700)
    assert.equal(state.result,early?'win':'ceasefire')
  }
  assert.deepEqual(restored,s)
})

function pierReturn(time,east){
  const s=startCareerPatrol('replacement',false,10)
  order(s,'heading',334)
  while(s.time<time){step(s);respond(s)}
  assert.equal(s.battle.career.pickup.at,459)
  if(east)order(s,'selectExit')
  order(s,'guide')
  order(s,'speed',9)
  return s
}

for(const [turn,east,keep,book,label] of [
  [459,true,1787,1667,'06:27:47 UTC · 2 min 0 s earlier'],
  [510,true,2309,1695,'06:28:15 UTC · 10 min 14 s earlier'],
  [510,false,1627,1705,'06:28:25 UTC · 1 min 18 s later']
])test('Compare booking '+(east?'East':'West')+' after West Pier at '+turn,()=>{
  const s=pierReturn(turn,east)
  const comparison=review(s)
  const selected=east?comparison.east:comparison.west
  assert.equal(selected.finish,keep)
  assert.equal(selected.bookedFinish,book)
  assert.equal((east?comparison.west:comparison.east).bookedFinish,undefined)
  assert.ok(comparison.html.includes('If booked '+label))
  assert.doesNotMatch(comparison.html,/ceasefire|statement|06:45 UTC/i)
  const booked=structuredClone(s)
  assert.ok(order(booked,'bookExit'))
  const receipt=review(booked)
  assert.doesNotMatch(receipt.html,/If booked/)
  assert.equal((east?receipt.east:receipt.west).finish,book)
  for(const [state,time] of [[s,keep],[booked,book]]){
    while(!state.result&&state.time<2700){
      step(state)
      respond(state)
      if(state.time===1799)assert.equal(state.battle.plan.seconds,194)
      if(state.time===1800)assert.equal(state.battle.plan.seconds,0)
    }
    assert.equal(state.result,'win')
    assert.equal(state.time,time)
  }
})

test('No booking ETA for a closed offer, uncertain crossing, missing entry or projected loss',()=>{
  const expired=pierReturn(650,true)
  assert.equal(order(structuredClone(expired),'bookExit'),false)
  assert.doesNotMatch(review(expired).html,/If booked/)
  const stopped=pierReturn(510,true)
  order(stopped,'speed',0)
  assert.doesNotMatch(review(stopped).html,/If booked/)
  const s=pierReturn(510,true)
  const routes=comparePassages(s)
  assert.doesNotMatch(passageMarkup(s,{...routes,lossAt:1695}),/If booked/)
  const uncertain=pierReturn(510,false)
  uncertain.battle.convoy.members[0].job='Yielding'
  const {west,html}=review(uncertain)
  assert.ok(west.schedule.unknown)
  assert.doesNotMatch(html,/If booked/)
})

test('Reid compares both exits against one UTC scale without using the journal limit',()=>{
  const s=pierReturn(510,true)
  const {html}=review(s)
  assert.equal(html.match(/\+30 min/g)?.length,2)
  assert.match(html,/ETA 06:26:46 UTC/)
  assert.match(html,/Traffic 06:14:19–06:16:05 UTC/)
  assert.match(html,/Convoy est. 06:12:09–06:12:42 UTC/)
  assert.equal(html.match(/class="bookedPin"/g)?.length,1)
  assert.doesNotMatch(html,/06:45 UTC|1440:00|ceasefire|statement/i)
  const longer=structuredClone(s)
  longer.deadline*=2
  assert.equal(review(longer).html,html)
  assert.ok(order(s,'bookExit'))
  assert.doesNotMatch(review(s).html,/bookedPin|If booked/)
})

test('Only an observed early arrival explains a missing booking before the cutoff',()=>{
  const s=pierReturn(510,true)
  const advance=to=>{while(s.time<to){step(s);respond(s)}}
  advance(565)
  const before=review(s).html
  assert.match(before,/Book East → West/)
  assert.match(before,/Book before 06:12 UTC or Fjord’s arrival/)
  assert.doesNotMatch(before,/Booking closed|06:09:26/)
  const booked=structuredClone(s)
  assert.ok(order(booked,'bookExit'))
  step(booked)
  respond(booked)
  assert.match(review(booked).html,/East exit booked at 06:09:25 UTC/)
  assert.doesNotMatch(review(booked).html,/Booking closed/)
  advance(566)
  const closed=/Booking closed · Fjord arrived 06:09:26 UTC/
  assert.match(review(s).html,closed)
  assert.doesNotMatch(review(s).html,/Book East → West/)
  assert.equal(order(structuredClone(s),'bookExit'),false)
  for(const change of [{reports166:false},{exitBooking:{lane:'main',time:565}},{plan:{...s.battle.plan,seconds:1}}]){
    const other=structuredClone(s)
    Object.assign(other.battle,change)
    assert.doesNotMatch(review(other).html,/Booking closed/)
  }
  advance(719)
  assert.match(review(s).html,closed)
  assert.doesNotMatch(review(s).html,/Book East → West/)
  advance(720)
  assert.doesNotMatch(review(s).html,/Booking closed|Book before/)
})

test('West requires steering and retains its longer wait when East is booked',()=>{
  const start=pierReturn(510,true)
  assert.match(review(start).html,/No entry if switched without steering/)
  for(const [book,guide,finish] of [[false,false,2700],[false,true,1627],[true,true,1825]]){
    const s=structuredClone(start)
    if(book)assert.ok(order(s,'bookExit'))
    assert.ok(order(s,'selectExit'))
    assert.equal(s.goal.hold,book?210:12)
    assert.equal(s.battle.guided,false)
    if(guide){
      order(s,'guide')
      order(s,'speed',9)
    }
    while(!s.result&&s.time<2700){step(s);respond(s)}
    assert.equal(s.time,finish)
    assert.equal(s.result,guide?'win':'ceasefire')
  }
})

test('Reid can compare guided West without changing the manual switch or booking East',()=>{
  const s=pierReturn(510,true)
  const {east,west,html}=review(s)
  assert.equal(east.lostHold,194)
  assert.match(html,/194 s lost/)
  assert.match(html,/Select West<br>Manual helm/)
  assert.match(html,/Auto 9 kn · Est. finish 06:27:07 UTC/)
  assert.match(html,/If West booked · 90 s · 06:28:25 UTC/)
  assert.doesNotMatch(html,/fastest|guideReturn|06:09:26|06:45 UTC|ceasefire/i)
  assert.equal(west.entry,'No entry')
  assert.equal(west.finish,undefined)
  assert.deepEqual(west.guided,{speed:9,finish:1627,bookedFinish:1705,diversion:{hold:210,finish:1825}})
  assert.match(html,/Book East → West · 210 s · 06:30:25 UTC/)
  assert.equal(guideReturn(s,order),false)
  const paid=structuredClone(s)
  assert.ok(order(paid,'bookExit'))
  const after=review(paid)
  assert.equal(after.west.guided.finish,west.guided.diversion.finish)
  assert.equal(after.west.guided.diversion,undefined)
  assert.doesNotMatch(after.html,/Book East → West/)
  assert.equal(after.west.guided.bookedFinish,undefined)
  assert.doesNotMatch(after.html,/194 s lost|If West booked|06:27:07/)
  const helm=boat=>[boat.targetHeading,boat.targetSpeed,boat.targetDepth]
  const before=helm(s)
  assert.ok(order(s,'selectExit'))
  assert.deepEqual(helm(s),before)
  const manual=review(s)
  assert.equal(manual.west.finish,undefined)
  assert.match(manual.html,/Auto to West exit · 9 kn/)
  assert.doesNotMatch(manual.html,/06:27:07|06:28:25/)
  assert.ok(guideReturn(s,order))
  assert.equal(s.targetSpeed,9)
  assert.equal(s.time,510)
  assert.equal(s.battle.guided,true)
  const chosen=review(s).west
  assert.equal(chosen.finish,west.guided.finish)
  assert.equal(chosen.bookedFinish,west.guided.bookedFinish)
  while(s.time<1616){step(s);respond(s)}
  assert.equal(s.battle.plan.seconds,1)
  while(!s.result&&s.time<1627){step(s);respond(s)}
  assert.equal(s.result,'win')
  assert.equal(s.battle.plan.seconds,12)
})

test('A diversion back East must restart its hold after North Haven',()=>{
  const s=pierReturn(510,false)
  const {east,html}=review(s)
  assert.equal(east.guided.bookedFinish,1695)
  assert.deepEqual(east.guided.diversion,{hold:210,finish:2309})
  assert.match(html,/Book West → East · 210 s · 06:38:29 UTC/)
  assert.ok(order(s,'bookExit'))
  assert.equal(review(s).east.guided.finish,east.guided.diversion.finish)
  assert.ok(order(s,'selectExit'))
  assert.ok(guideReturn(s,order))
  while(!s.result&&s.time<2310){step(s);respond(s)}
  assert.equal(s.result,'win')
  assert.equal(s.time,east.guided.diversion.finish)
})

test('Return preview respects unknown traffic, lost boats and standalone manual helm',()=>{
  const s=pierReturn(510,true)
  const routes=comparePassages(s)
  const limited=passageMarkup(s,{...routes,lossAt:1825})
  assert.match(limited,/06:27:07/)
  assert.match(limited,/06:28:25/)
  assert.doesNotMatch(limited,/Book East → West|06:30:25/)
  assert.doesNotMatch(passageMarkup(s,{...routes,lossAt:1627}),/Auto 9 kn|If West booked|194 s lost/)
  s.battle.convoy.members[0].job='Yielding'
  assert.equal(review(s).west.guided,undefined)
  const regional=startEncounter(1987,false,0,true,'ocean172-2','manual')
  const before=structuredClone(regional)
  assert.equal(guideReturn(regional,order),false)
  assert.doesNotMatch(passageMarkup(regional,comparePassages(regional)),/guideReturn|Auto 9 kn/)
  assert.deepEqual(regional,before)
  const idle=pierReturn(510,true)
  assert.ok(order(idle,'selectExit'))
  order(idle,'speed',0)
  assert.equal(guideReturn(idle,order),false)
  assert.doesNotMatch(review(idle).html,/guideReturn/)
})

test('The three chart tracks match six minutes of keeping, selecting, or guiding West',()=>{
  const s=pierReturn(510,true)
  const before=structuredClone(s)
  const {current,alternate,guidedTrack}=comparePassages(s)
  assert.deepEqual(s,before)
  const draft={current:current.projection,proposed:alternate.projection,guidedTrack}
  const frame=passageFrame(s,draft,1080,830)
  for(const [action,path] of Object.entries(draft)){
    const boat=structuredClone(s)
    if(action!=='current')assert.ok(order(boat,'selectExit'))
    if(action==='guidedTrack')assert.ok(guideReturn(boat,order))
    assert.equal(path.points.length,72)
    for(const point of path.points){
      for(let i=0;i<5;i++){step(boat);respond(boat)}
      assert.equal(boat.time,s.time+point.t)
      assert.ok(Math.hypot(boat.x-point.x,boat.y-point.y)<1e-6,action+' at '+point.t)
      assert.ok(Math.abs(point.x-frame.x)*frame.scale<=540-130)
      assert.ok(Math.abs(point.y-frame.y)*frame.scale<=415-70)
    }
    assert.equal(boat.x<s.x,action==='guidedTrack')
    assert.ok(boat.y>s.y)
  }
  assert.ok(order(s,'selectExit'))
  assert.equal(comparePassages(s).guidedTrack,undefined)
  const uncertain=pierReturn(510,true)
  uncertain.battle.convoy.members[0].job='Yielding'
  assert.equal(comparePassages(uncertain).guidedTrack,undefined)
})
