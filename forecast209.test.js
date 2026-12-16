import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {newConvoy,moveConvoy} from './convoy.js'
import {scheduledTraffic} from './bluewater.js'
import {civilianWindow} from './passage-window.js'

function anchored(time){
  const {convoy,traffic}=startEncounter(7,false,0,true,'ocean207-2','manual').battle
  for(let t=1;t<=time;t++)moveConvoy(convoy,t,scheduledTraffic(traffic,t))
  assert.ok(convoy.members.every(v=>v.job==='At anchor'&&!v.speed))
  Object.assign(traffic.alternate,{x:-1600,y:7800,radius:180})
  return {time,deadline:7200,battle:{convoy,traffic,civilianCrossing:true}}
}

// Deliberately run every second, including all layovers and the final tick.
function reference(s){
  const {convoy,traffic}=structuredClone(s.battle)
  const gate=traffic.alternate,windows=[]
  let delay
  for(let t=s.time;t<=s.deadline;t++){
    if(t>s.time)moveConvoy(convoy,t,scheduledTraffic(traffic,t))
    const yielding=convoy.members.find(v=>v.job==='Yielding')
    if(yielding&&!delay)delay={name:yielding.name,start:t}
    if(!convoy.members.some(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius))continue
    if(windows.at(-1)?.end===t)windows.at(-1).end++
    else windows.push({start:t,end:t+1,source:'Convoy'})
  }
  return {windows,delay}
}

function check(s){
  const before=structuredClone(s),expected=reference(s)
  assert.deepEqual(civilianWindow(s),expected)
  assert.deepEqual(s,before)
  return expected
}

test('the gate forecast accounts for a pending transfer before the tug joins the queue',()=>{
  // Bergen is in the public queue. Puffin joins on the next tick.
  const s=anchored(1318)
  const {convoy,traffic}=s.battle
  function until(time){
    while(s.time<time){
      s.time++
      moveConvoy(convoy,s.time,scheduledTraffic(traffic,s.time))
    }
  }
  assert.deepEqual(convoy.terminal.calls.map(c=>c.id),['G1','G2'])
  const early=check(s)
  assert.deepEqual(early.windows.map(w=>[w.start,w.end]),[[2262,2349],[4761,4832],[5787,5873]])
  until(1634)
  assert.equal(convoy.cargoPending,true)
  assert.equal(convoy.shuttle.departure,1755)
  assert.deepEqual(check(s),early)
  const clear=structuredClone(s)
  clear.battle.convoy.cargoPending=false
  const regular=check(clear)
  assert.deepEqual(regular.windows.map(w=>({...w,start:w.start+180,end:w.end+180})),early.windows)
  until(1635)
  assert.equal(convoy.shuttle.cargoAt,s.time)
  assert.equal(convoy.shuttle.departure,1935)
  assert.deepEqual(check(s),early)
  // The last closure is still counted if entry falls on the very last tick.
  const last=early.windows.at(-1)
  until(last.start-1)
  s.deadline=s.time
  assert.deepEqual(check(s).windows,[])
  s.deadline++
  assert.deepEqual(check(s).windows,[{...last,end:s.deadline+1}])
})

test('a delayed tug closes the same gate on three legs after the convoy anchors',()=>{
  const s=anchored(1635)
  assert.ok(s.battle.convoy.shuttle.departure>s.battle.convoy.shuttle.due)
  const {windows,delay}=check(s)
  assert.equal(windows.length,3)
  assert.ok(windows[0].start>s.battle.convoy.shuttle.departure)
  assert.equal(delay,undefined)
  const {traffic}=s.battle
  Object.assign(traffic.main,{x:-1600,y:7710})
  traffic.closes=2200
  traffic.opens=2294
  const shifted=check(s)
  assert.equal(shifted.delay?.name,'Puffin')
  assert.ok(shifted.windows[0].end>windows[0].end)
})

test('a gate occupied at the north berth reopens and closes again through the deadline',()=>{
  const s=anchored(1320)
  assert.equal(s.battle.convoy.cargoPending,true)
  const {x,y}=s.battle.convoy.members[2]
  Object.assign(s.battle.traffic.alternate,{x,y,radius:75})
  s.deadline=5200
  const {windows}=check(s)
  assert.equal(windows.length,2)
  assert.equal(windows[0].start,s.time)
  assert.equal(windows[1].end,s.deadline+1)
})

test('only the final reservation at +120 seconds reaches the west lane',()=>{
  const convoy=newConvoy(12)
  const liner=convoy.members[1]
  const {x,y}=liner
  liner.y-=100
  // At tick 1 the last sample falls one metre inside the lane. The
  // previous sample is 50 metres farther west. Only the shifted row fits.
  const traffic={closes:121,opens:187,main:{x:x-239+330,y:y+55},alternate:{x,y,radius:150}}
  const s={time:0,deadline:1,battle:{convoy,traffic,civilianCrossing:true}}
  assert.deepEqual(check(s).delay,{name:'Bergen',start:1})
  traffic.main.x-=2
  assert.equal(check(s).delay,undefined)
})
