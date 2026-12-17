import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,settleCaptain,waitCaptain,endCaptain} from './captain-save.js'
import {prepareDeparture} from './captain-flow.js'
import {serviceLedger,yardSummary} from './captain-review.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const {slots,startSlot}=JSON.parse(readFileSync(new URL('./docs/evidence/recorder-recovery/reid.json',import.meta.url)))

function westPierReturn(dive,repair){
  let raw=slots[startSlot]
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const first=loadCaptain(storage).career
  const career=nextCaptain(first,'replacement')
  const {state:s}=prepareDeparture(career,true)
  function advance(time){
    while(!s.result&&s.time<time){step(s);respond(s)}
  }
  advance(510)
  order(s,'selectExit')
  order(s,'guide')
  order(s,'speed',16)
  if(dive){
    order(s,'depth',220)
    advance(590)
    order(s,'depth',38)
    advance(690)
    assert.ok(s.hull<100)
    if(repair){
      order(s,'repair')
      advance(780)
      if(!s.battle.guided)order(s,'guide')
      order(s,'speed',16)
    }
  }
  advance(2700)
  assert.equal(s.result,'win')
  assert.ok(settleCaptain(career,s,raw,storage).ok)
  return {storage,first:first.portReport,time:s.time}
}

for(const [condition,dive,repair,yard] of [
  ['intact',false,false,undefined],
  ['damaged',true,false,{points:3,kits:0}],
  ['repaired at sea',true,true,{points:0,kits:1}]
]){
  test('West Pier delivery survives return, wait and accord with Sable '+condition,()=>{
    const {storage,first,time}=westPierReturn(dive,repair)
    const report={time,exit:'East',collectedAt:459}
    if(yard)report.yard=yard
    function reload(){
      const slot=loadCaptain(storage)
      assert.deepEqual(slot.career.portReport,first)
      assert.deepEqual(slot.career.secondReport,report)
      const ledger=serviceLedger(slot.career)
      assert.equal(ledger.completed,1)
      assert.deepEqual(ledger.entries[1],{assigned:true,helped:true,seconds:time})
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

test('Invalid second yard work cannot replace the port save',()=>{
  const {storage}=westPierReturn(true,false)
  const {career,raw}=loadCaptain(storage)
  for(const exit of [null,0,"East exit","Unknown",{}]){
    const invalid={...career,secondReport:{...career.secondReport,exit}}
    assert.deepEqual(waitCaptain(invalid,raw,storage),{ok:false,reason:"invalid"})
    assert.equal(storage.getItem(),raw)
  }
  for(const yard of [null,{points:0,kits:0},{points:-1,kits:1},{points:101,kits:0},
    {points:0.5,kits:0},{points:0,kits:3},{points:3},{points:3,kits:0,ready:true}]){
    const invalid={...career,secondReport:{...career.secondReport,yard}}
    assert.deepEqual(waitCaptain(invalid,raw,storage),{ok:false,reason:'invalid'})
    assert.equal(storage.getItem(),raw)
  }
})

test('Faslane estimates work from the second return across midnight',()=>{
  const report={time:1500,yard:{points:34,kits:1}}
  assert.equal(yardSummary(report,19),
    'Yard work · 18 h to restore 34 hull points and replace 1 repair kit. Estimated ready 20 June at 00:25:00 UTC.')
  assert.equal(yardSummary({time:1500},19),'')
})
