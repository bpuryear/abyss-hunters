import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'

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
