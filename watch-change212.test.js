import test from 'node:test'
import assert from 'node:assert/strict'
import {earlierChange,watchEntries} from './watch-history.js'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {addReport} from './watch-stamps.js'
import {clock} from './operations.js'

function links(state,frames){
  const {lines,times}=watchEntries(state,frames.length-1)
  return lines.map((_,i)=>earlierChange(frames,lines,times,i)).filter(Boolean)
}

test('Earlier change appears only when the exact public revision leaves Watch',()=>{
  const change={time:1379,convoy:'Puffin takes Bergen’s delayed cargo. Southbound 31:00 instead of 28:00.',shuttleChange:true}
  const arrival={time:3361,convoy:'Puffin · Cargo delivered. Berth clear.',shuttleDelivery:change.time}
  const frames=[]
  frames[change.time]=change
  frames[arrival.time]=arrival
  const state={single:true,log:[],logTimes:[]}
  function report(time,message){
    state.time=time
    addReport(state,message)
    frames[time]??={time}
  }
  report(change.time,change.convoy)
  report(change.time,'Other service')
  for(let i=1;i<=3;i++)report(change.time+i,'Other event')
  report(arrival.time,arrival.convoy)
  report(arrival.time,'Same second, separate notice')
  for(let i=1;i<=25;i++)report(arrival.time+i,'Exit changed')
  assert.equal(state.log.length,32)
  assert.deepEqual(links(state,frames),[])
  report(arrival.time+26,'Exit changed')
  const before=structuredClone(state)
  assert.deepEqual(links(state,frames),['22:59 · '+change.convoy])
  assert.deepEqual(state,before)
  frames[change.time]={time:change.time,convoy:change.convoy}
  assert.deepEqual(links(state,frames),[])
  frames[change.time]=change
  delete arrival.shuttleDelivery
  assert.deepEqual(links(state,frames),[])
})

// Issue 6. Fill the 32-message log while Puffin keeps sailing off camera.
function restore(seed,changes,end=7199){
  const s=startEncounter(seed,false,0,true,'ocean207-2','manual')
  s.battle.wake.automatic=true
  const inputs=[[0,'ocean207-2',0,'manual']]
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  while(s.time<end&&!s.result){
    if(s.time>=2400&&(s.time-2400)%120===0&&inputs.length<changes+2){
      assert.ok(order(s,'selectExit'))
      record(inputs,s,'selectExit')
    }
    step(s)
    respond(s)
  }
  assert.equal(s.time,end)
  assert.equal(inputs.length,changes+2)
  const result=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(result.state.log,s.log)
  return result
}

test('Watch at 119:59 links one public schedule change only after rollover',()=>{
  for(const count of [25,26]){
    const {review,state}=restore(7,count)
    const delivery=review.find(frame=>Number.isInteger(frame.shuttleDelivery))
    assert.ok(delivery?.convoy.includes('Cargo delivered'))
    const change=review[delivery.shuttleDelivery]
    assert.match(change.convoy,/Puffin takes Bergen’s delayed cargo/)
    assert.ok(state.log.includes(delivery.convoy))
    assert.equal(state.log.includes(change.convoy),count===25)
    assert.deepEqual(links(state,review),count===25?[]:[clock(change.time)+' · '+change.convoy])
  }
})

test('Watch invents no links on a quiet trip or a restore before the change',()=>{
  for(const {state,review} of [restore(10,32),restore(7,0,1634)]){
    assert.equal(review.some(f=>f.shuttleChange),false)
    assert.deepEqual(links(state,review),[])
  }
})

test('Watch keeps both 21:59 reports on their original tick across a 22:01 reload',()=>{
  const s=startEncounter(7,false,0,true,'ocean207-2','manual')
  s.battle.wake.automatic=true
  const inputs=[[0,'ocean207-2',0,'manual']]
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  while(s.time<1321&&!s.result){
    if(s.time===1319){
      assert.ok(order(s,'selectExit'))
      record(inputs,s,'selectExit')
    }
    step(s)
    respond(s)
  }
  assert.equal(s.time,1321)
  const {state,review}=decodeBattle(encodeBattle(s,inputs))
  const entries=watchEntries(state,state.time)
  assert.deepEqual(entries,watchEntries(s,s.time))
  assert.deepEqual(entries.times.slice(0,3),[1320,1319,1319])
  assert.match(entries.lines[0],/Assignment expired/)
  assert.match(entries.lines[1],/West exit selected/)
  assert.match(entries.lines[2],/Puffin/)
  assert.equal(review[1319].gate,'East exit')
  assert.equal(review[1320].gate,'West exit')
})
