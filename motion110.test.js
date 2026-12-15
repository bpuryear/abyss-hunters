import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {scheduledTraffic} from './bluewater.js'
import {moveConvoy} from './convoy.js'
import {civilianWindow} from './passage-window.js'
import {convoyAtOuter} from './traffic.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const seeds=[1987,...Array.from({length:16},(_,i)=>i+1)]
const voyage=(seed,deadline)=>{
  const s=startEncounter(seed,false,0,true,'ocean110')
  assert.ok(s.battle.civilianCrossing)
  s.battle.convoy.pilotAt=deadline
  return s
}

test('Civilian departures stay on smooth tracks with separate lanes and scheduled traffic',()=>{
  let split=0,joined=0
  for(const seed of seeds)for(const due of [660,1020]){
    const s=voyage(seed,due)
    const {convoy:g,traffic}=s.battle
    let firstSplit,arrival
    for(let time=1;time<=s.deadline;time++){
      const before=g.members.map(({x,y,heading,speed})=>({x,y,heading,speed}))
      const scheduled=scheduledTraffic(traffic,time)
      moveConvoy(g,time,scheduled)
      if(g.members[0].y>=g.north+1950)arrival??=time
      assert.equal(g.arrivedAt,arrival)
      if(g.splitAt>0){
        firstSplit??=time
        assert.equal(g.splitAt,firstSplit)
        assert.notEqual(g.members[0].job,'Waiting')
      }
      for(const [i,v] of g.members.entries()){
        const p=before[i]
        assert.equal(v.id,'G'+(i+1))
        assert.ok(v.speed>=0&&v.speed<=12)
        assert.ok(v.speed-p.speed<=.090001)
        assert.ok(Math.abs((v.heading-p.heading+540)%360-180)<=.600001)
        const angle=v.heading*Math.PI/180,travel=v.speed*.514444
        assert.ok(Math.abs(v.x-p.x-Math.sin(angle)*travel)<1e-8)
        assert.ok(Math.abs(v.y-p.y-Math.cos(angle)*travel)<1e-8)
        for(let j=0;j<i;j++)assert.ok(distance(v,g.members[j])>400)
        for(const bank of s.hazards)assert.ok(distance(v,bank)-bank.radius>250)
        // The first pose is the transit now. Other entries reserve future lane space.
        assert.ok(distance(v,scheduled[0])>165)
      }
    }
    if(firstSplit)split++
    else joined++
  }
  assert.ok(split>0&&joined>0)
})

test('After separation a public forecast follows real gate occupancy under the same published timetable',()=>{
  let checked=0,entered=0
  for(const seed of seeds){
    const s=voyage(seed,660)
    const {convoy:g,traffic}=s.battle
    let forecast
    for(s.time=1;s.time<=s.deadline;s.time++){
      moveConvoy(g,s.time,scheduledTraffic(traffic,s.time))
      // Exclude unpublished future failures and current service interruptions.
      if(!g.splitAt||s.time<g.delay+g.service)continue
      if(!forecast){
        const result=civilianWindow(s)
        if(!result?.windows)continue
        checked++
        forecast=result.windows
      }
      const actual=!!convoyAtOuter(s)
      const expected=forecast.some(({start,end})=>start<=s.time&&s.time<end)
      assert.equal(actual,expected,'Seed '+seed+' at '+s.time)
      if(actual)entered++
    }
  }
  assert.ok(checked>0&&entered>0)
})
