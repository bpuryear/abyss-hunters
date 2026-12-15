import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {waterReadout,full} from './integrity.js'
import {repairOutlook} from './damage-sheet.js'

function reopening(){
  const s=startEncounter(145,true,0,true,'crossing')
  for(let i=0;i<967;i++)step(s)
  assert.equal(s.time,967)
  assert.equal(s.result,null)
  return s
}

function preview(s){
  const before=structuredClone(s)
  const result=repairOutlook(s)
  assert.deepEqual(s,before,'forecast mutated live state')
  return result
}

test('145 at 16:07 · compare both immediate orders against live simulation',()=>{
  const s=reopening()
  const outlook=preview(s)
  const pumping=structuredClone(s)
  assert.ok(order(pumping,'pump'))
  assert.deepEqual(preview(pumping),outlook,'continued pumping must not toggle pumps off')
  for(let i=0;i<60;i++)step(pumping)
  assert.equal(pumping.result,null)
  assert.equal(pumping.time,s.time+60)
  assert.equal(waterReadout(pumping.battle.own).level,'96%')

  const repairing=structuredClone(s)
  order(repairing,'repair')
  assert.equal(repairing.repairing,60)
  for(let i=0;i<60&&!repairing.result;i++)step(repairing)
  assert.equal(repairing.result,'loss')
  assert.equal(repairing.battle.own.water,full)
  assert.equal(repairing.time-s.time,24)
  assert.deepEqual(outlook,{
    seconds:60,pump:waterReadout(pumping.battle.own).level+' water in 60s',
    repair:'Sinks in '+(repairing.time-s.time)+'s',
    late:false,pumpLost:false,repairLost:true
  })
})

test('a short deadline shows too late unless flooding happens within the window',()=>{
  const s=reopening()
  s.deadline=s.time+23
  assert.deepEqual(preview(s),{
    seconds:23,pump:'96% water in 23s',repair:'Past deadline',late:true,pumpLost:false,repairLost:false
  })
  s.deadline++
  assert.deepEqual(preview(s),{
    seconds:24,pump:'96% water in 24s',repair:'Sinks in 24s',late:false,pumpLost:false,repairLost:true
  })
  s.deadline=s.time
  assert.equal(preview(s),undefined)
})

test('no comparison without a leak, kit or available main crew',()=>{
  const s=reopening()
  assert.equal(preview(startEncounter(145,true,0,true,'crossing')),undefined)
  assert.equal(preview({...s,repairs:0}),undefined)
  assert.equal(preview({...s,battle:{...s.battle,patch:{key:'drive',remaining:1}}}),undefined)
  order(s,'repair')
  assert.equal(preview(s),undefined)
})

test('the same dry reading distinguishes pumping an open leak from sealing it',()=>{
  const s=startEncounter(145,true,0,true,'crossing')
  Object.assign(s.battle.own,{drive:1,water:0,rooms:[0,0,0]})
  assert.equal(preview(s).pump,'0% water in 60s')
  assert.equal(preview(s).repair,'Sealed · 0% water')
})
