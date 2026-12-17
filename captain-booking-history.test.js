import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain,settleCaptain,waitCaptain,endCaptain} from './captain-save.js'
import {prepareDeparture} from './captain-flow.js'
import {serviceLedger} from './captain-review.js'
import {serviceHistory} from './captain-timeline.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const {slots,startSlot}=JSON.parse(readFileSync(new URL('./docs/evidence/recorder-recovery/reid.json',import.meta.url)))

function sail(s,time){
  while(!s.result&&s.time<time){step(s);respond(s)}
  assert.equal(s.time,time)
}

function westWin(booking,arrival){
  let raw=slots[startSlot]
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(storage).career,'replacement')
  assert.equal(career.seed,10)
  const {state:s,inputs}=prepareDeparture(career,true)
  function issue(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function turn(){
    issue('selectExit')
    issue('guide')
    issue('speed',9)
  }
  sail(s,510)
  turn()
  if(booking?.lane!=='main')turn()
  if(booking){
    sail(s,booking.time)
    issue('bookExit')
    if(booking.lane==='main')turn()
  }
  sail(s,1500)
  assert.ok(saveCaptain(career,s,inputs,raw,storage).ok)
  const saved=loadCaptain(storage)
  const resumed=saved.replay.state
  assert.equal(resumed.time,1500)
  assert.equal(resumed.goal.name,'West exit')
  assert.deepEqual(resumed.battle.exitBooking,booking)
  sail(resumed,arrival)
  assert.equal(resumed.result,'win')
  return {career:saved.career,state:resumed,raw:saved.raw,storage}
}

function westReturn(booking,arrival){
  const {career,state,raw,storage}=westWin(booking,arrival)
  assert.ok(settleCaptain(career,state,raw,storage).ok)
  return storage
}

for(const [place,time,arrival] of [
  [null,null,1627],['West',510,1705],['West',540,1705],['East',510,1825],['East',540,1830]
]){
  test('Reid returns via West '+(place?'after booking '+place+' at '+time:'without booking'),()=>{
    const booking=place?{lane:place==='East'?'main':'alternate',time}:undefined
    const storage=westReturn(booking,arrival)
    const report={time:arrival,exit:'West',collectedAt:459}
    if(booking)report.booking=booking
    function reload(){
      const slot=loadCaptain(storage)
      assert.deepEqual(slot.career.secondReport,report)
      const history=serviceHistory(slot.career)
      const bookings=history.filter(e=>e.title.endsWith(' booked'))
      assert.deepEqual(bookings.map(e=>[e.title,e.second,e.place]),
        place?[[place+' booked',86400+time,place]]:[])
      const links=history.filter(e=>e.patrol===2)
      assert.deepEqual(links.map(e=>[e.title,e.second,e.place]),[['Return to Faslane',86400+arrival,'West']])
      assert.equal(links[0].detail.includes('Switch time and reason unrecorded.'),place==='East')
      assert.equal(links[0].detail.includes('This fixed the hold times.'),!!place)
      const ledger=serviceLedger(slot.career)
      assert.equal(ledger.completed,1)
      assert.deepEqual(ledger.entries[1],{assigned:true,helped:true,seconds:arrival})
      return slot
    }
    const port=reload()
    assert.ok(port.inPort)
    assert.ok(waitCaptain(port.career,port.raw,storage).ok)
    const waiting=reload()
    assert.ok(waiting.career.waiting)
    assert.ok(endCaptain(waiting.career,null,waiting.raw,storage).ok)
    const final=reload()
    assert.ok(final.ended)
    assert.deepEqual(final.career.ending,{location:'port',collectedAt:459})
  })
}

test('Malformed reservations cannot replace the Faslane save',()=>{
  const storage=westReturn(undefined,1627)
  const {career,raw}=loadCaptain(storage)
  for(const booking of [null,{},{lane:'East',time:510},{lane:'main'},{time:510},
    {lane:'main',time:510,exit:'West'},...[-1,510.5,'510',720,721,1628].map(time=>({lane:'main',time}))]){
    const invalid={...career,secondReport:{...career.secondReport,booking}}
    assert.deepEqual(waitCaptain(invalid,raw,storage),{ok:false,reason:'invalid'},JSON.stringify(booking))
    assert.equal(storage.getItem(),raw)
  }
})

test('Settlement rejects an invented reservation and a booking after Fjord arrives',()=>{
  for(const booked of [false,true]){
    const {career,state,raw,storage}=westWin(booked?{lane:'main',time:510}:undefined,booked?1825:1627)
    const {arrivedAt}=state.battle.convoy
    assert.ok(arrivedAt>510&&arrivedAt+1<720)
    state.battle.exitBooking={lane:'main',time:booked?arrivedAt+1:510}
    assert.deepEqual(settleCaptain(career,state,raw,storage),{ok:false,reason:'invalid'})
    assert.equal(storage.getItem(),raw)
  }
})

test('A departure-time booking follows the sailing and respects the earlier seed 7 cutoff',()=>{
  const {cases}=JSON.parse(readFileSync(new URL('./docs/evidence/service-ledger/report.json',import.meta.url)))
  let raw=cases[0].first
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(store).career,'replacement')
  const {state:s}=prepareDeparture(career,true)
  assert.equal(career.seed,7)
  assert.ok(order(s,'bookExit'))
  sail(s,510)
  order(s,'guide')
  order(s,'speed',9)
  sail(s,1644)
  assert.ok(settleCaptain(career,s,raw,store).ok)
  const port=loadCaptain(store)
  const history=serviceHistory(port.career)
  const titles=history.filter(e=>e.second===86400).map(e=>e.title)
  assert.equal(titles.at(-1),'West booked')
  assert.ok(titles.includes('Second departure'))
  const invalid=structuredClone(port.career)
  invalid.secondReport.booking.time=360
  assert.deepEqual(waitCaptain(invalid,raw,store),{ok:false,reason:'invalid'})
  assert.equal(raw,port.raw)
})
