import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {updateWatchLine} from './watch-line.js'
import {step,order} from './sim.js'

for(const outer of [false,true])test('Both holds require clearance, pilot stays at '+(outer?'Outer':'North'),()=>{
  const s=startEncounter(8,outer,2,true,'kelda155','auto')
  while(s.time<210)step(s)
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  const booked=get(outer?'alternateLane':'mainLane'),other=get(outer?'mainLane':'alternateLane')
  function read(reset){
    updateWatchLine(s,get,get,true,{arrival:180},undefined,reset)
    return [booked,other].map(n=>n.firstElementChild.textContent)
  }
  const pending=read()
  for(const title of pending){
    assert.match(title,/Hold locked/)
    assert.doesNotMatch(title,/Pilot/)
  }
  assert.ok(order(s,'bookWatch'))
  const [home]=read()
  assert.match(home,/^◆ .*Pilot · 12 s.*Hold locked/)
  assert.ok(order(s,'divert'))
  const [pilot,chosen]=read()
  assert.match(pilot,/Pilot · 12 s · Hold locked/)
  assert.match(chosen,/^◆ .*210 s.*Hold locked/)
  assert.doesNotMatch(chosen,/Pilot/)
  assert.ok(order(s,'withdraw'))
  for(const title of read())assert.doesNotMatch(title,/Hold locked/)
  const [loss]=read({lane:s.battle.cargo.reservedLane,seconds:6,time:s.time,detail:'Route change',route:true})
  assert.match(loss,/Pilot · 6 s lost · Route change/)
  assert.ok(order(s,'divert'))
  s.time=s.deadline-3
  assert.match(read()[0],/Pilot · 12s hold · 9s short/)
})
