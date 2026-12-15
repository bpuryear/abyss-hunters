import test from 'node:test'
import assert from 'node:assert/strict'
import {newConvoy,moveConvoy} from './convoy.js'
import {scheduledTraffic} from './bluewater.js'
import {civilianWindow,passageWindows} from './passage-window.js'

function world(flow){
  const convoy=newConvoy(12)
  Object.assign(convoy,{flow,service:0})
  const v=convoy.members[1]
  const traffic={alternate:{x:v.x+450,y:v.y+900,radius:230},main:{x:10000,y:10000},closes:200,opens:300,diverted:true}
  return {time:0,deadline:540,battle:{convoy,traffic,civilianCrossing:true}}
}

function live(s){
  const {convoy,traffic}=s.battle
  const gate=traffic.alternate,windows=[]
  for(let t=s.time;t<=s.deadline;t++){
    if(t>s.time)moveConvoy(convoy,t,scheduledTraffic(traffic,t))
    const inside=convoy.members.some(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
    if(inside){
      if(windows.at(-1)?.end===t)windows.at(-1).end++
      else windows.push({start:t,end:t+1,source:'Convoy'})
    }
  }
  return windows
}

test('public traffic forecasts reproduce actual occupancy under opposing and transverse currents',()=>{
  const entries=new Set()
  for(const x of [-.23,0,.23])for(const y of [-.7,0,.7]){
    const s=world({x,y}),before=structuredClone(s)
    const forecast=passageWindows(s)
    assert.deepEqual(s,before)
    assert.equal(forecast.unknown,false)
    assert.deepEqual(forecast.windows,live(s))
    assert.ok(forecast.windows.length)
    entries.add(forecast.windows[0].start)
  }
  assert.ok(entries.size>=3)
})

test('adverse flow can carry a waiting ship back into a cleared area',()=>{
  const s=world({x:0,y:-.75})
  const {convoy,traffic}=s.battle
  const v=convoy.members[1]
  convoy.members[0].y=520
  convoy.members[2].y=510
  v.y=500
  v.speed=0
  v.job='Waiting'
  traffic.alternate={x:v.x,y:v.y-103,radius:100}
  s.deadline=30
  const estimate=civilianWindow(s)
  assert.deepEqual(estimate.windows,live(s))
  assert.ok(estimate.windows.length)
})

test('projection reads public flow and poses only, leaving hidden disruptions unknown',()=>{
  const s=world({x:.2,y:.5}),g=s.battle.convoy
  const expected=civilianWindow(s)
  const privateField={get(){throw Error('private field read')}}
  for(const key of ['delay','service','history','pilotAt'])Object.defineProperty(g,key,privateField)
  Object.defineProperty(g.flow,'future',{...privateField,enumerable:true})
  Object.defineProperty(s,'contacts',privateField)
  assert.deepEqual(civilianWindow(s),expected)
  g.members[1].job='Engine trouble'
  assert.deepEqual(civilianWindow(s),{uncertain:true})
})
