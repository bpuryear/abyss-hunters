import test from 'node:test'
import assert from 'node:assert/strict'
import {newConvoy} from './convoy.js'
import {cargoNotice,shuttleOrder} from './shuttle-schedule.js'
import {berthCall,extendCall,terminalNotice} from './terminal.js'

function arrive(v){
  v.speed=0
  v.job='At anchor'
}

test('one crew accepts simultaneous arrivals in stable order, including the exact handoff tick',()=>{
  const g=newConvoy(8)
  g.members.forEach(arrive)
  g.cargoPending=true
  shuttleOrder(g,100)
  assert.deepEqual(g.terminal.calls.map(c=>[c.id,c.start,c.end]),[['G1',100,340],['G2',340,580],['G3',580,700]])
  assert.match(terminalNotice(g,'G3',339),/After Fjord, Bergen/)
  assert.match(terminalNotice(g,'G3',340),/After Bergen/)
  const before=g.terminal
  shuttleOrder(g,579)
  assert.equal(g.cargoPending,true)
  shuttleOrder(g,580)
  assert.equal(before.calls[2].end,700)
  assert.equal(g.terminal.calls[2].end,880)
  assert.equal(g.shuttle.departure,880)
  assert.equal(g.shuttle.cargoAt,580)
  assert.equal(shuttleOrder(g,879),'hold')
  assert.equal(shuttleOrder(g,880),'south')
})

test('late cargo waits through a round trip then loads on an idle crew immediately',()=>{
  const g=newConvoy(8)
  const [,liner,tug]=g.members
  g.cargoPending=true
  g.north=0
  arrive(tug)
  shuttleOrder(g,100)
  arrive(liner)
  shuttleOrder(g,101)
  assert.equal(shuttleOrder(g,480),'south')
  assert.equal(g.cargoPending,true)
  tug.y=-1800
  shuttleOrder(g,2000)
  assert.equal(shuttleOrder(g,2400),'north')
  tug.y=3500
  shuttleOrder(g,4000)
  assert.equal(g.shuttle.cargoAt,4000)
  assert.equal(g.cargoPending,false)
  assert.equal(g.terminal.calls.length,3)
  assert.equal(g.terminal.calls[2].end,4300)
  assert.equal(g.shuttle.departure,4380)
  assert.match(cargoNotice(g,4299),/Loading 66:40/)
  assert.match(cargoNotice(g,4300),/Loaded 71:40/)
  assert.doesNotMatch(cargoNotice(g,4300),/departure/)
})

test('extra work shifts later calls only until the next open interval',()=>{
  const g={}
  const slot=berthCall(g,'A',60,60)
  berthCall(g,'B',130,60)
  berthCall(g,'C',300,60)
  extendCall(g,slot,40)
  assert.deepEqual(g.terminal.calls.map(c=>[c.at,c.start,c.end]),[[60,60,160],[130,160,220],[300,300,360]])
})
