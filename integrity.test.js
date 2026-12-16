import test from 'node:test'
import assert from 'node:assert/strict'
import {chartFaults,leakBay,integrity,breach,tickIntegrity,condition,modules,validIntegrity} from './integrity.js'

function run(m,seconds,repair=false){
  const events=[]
  for(let i=0;i<seconds;i++){
    const line=tickIntegrity(m,repair)
    if(line) events.push(line)
  }
  return events
}

test('successive compartment marks compress the time available to recover',()=>{
  for(const [marks,seconds] of [[1,600],[2,200],[3,60]]){
    const m=integrity()
    for(let i=0;i<marks;i++)breach(m,i/3)
    assert.equal(condition(m).flooding,true)
    const events=run(m,seconds-1)
    assert.equal(events.length,2)
    assert.equal(condition(m).lost,false)
    assert.match(tickIntegrity(m,false),/overwhelmed/)
    const end=structuredClone(m)
    run(m,60,true)
    assert.deepEqual(m,end)
    assert.ok(validIntegrity(m))
  }
})
test('partial work survives serialization and the most damaged module gets priority',()=>{
  const m=integrity()
  breach(m,.4)
  breach(m,.4)
  run(m,59,true)
  assert.equal(modules(m)[1].status,'Failed')
  const copy=JSON.parse(JSON.stringify(m))
  assert.match(tickIntegrity(copy,true),/Helm stabilized/)
  assert.equal(condition(copy).slowTurn,true)
  run(copy,60,true)
  assert.deepEqual(copy,integrity())
})
test('interrupted work resets and repaired compartments drain gradually',()=>{
  const m=integrity()
  breach(m,.99)
  run(m,400)
  run(m,59,true)
  tickIntegrity(m,false)
  tickIntegrity(m,true)
  assert.equal(condition(m).depthLocked,true)
  run(m,59,true)
  assert.ok(m.water>0)
  assert.equal(condition(m).depthLocked,false)
  assert.equal(condition(m).flooding,false)
  run(m,100)
  assert.deepEqual(m,integrity())
})
test('saturated compartments redirect later damage and invalid counters are rejected',()=>{
  const m=integrity()
  for(let i=0;i<3;i++)breach(m,0)
  assert.ok(condition(m).speedLimited && condition(m).slowTurn)
  for(const v of [null,{}, {...m,trim:3},{...m,water:601},{...m,helm:.5},{...m,work:60}]){
    assert.equal(validIntegrity(v),false)
  }
})

test('a further breach can overwhelm a boat already taking water',()=>{
  const m=integrity()
  breach(m,.2)
  run(m,60)
  breach(m,.6)
  run(m,60)
  assert.match(breach(m,.1),/overwhelmed/)
  assert.equal(condition(m).lost,true)
  assert.deepEqual(modules(m).map(v=>v.name),['Drive','Helm','Trim','Water'])
})

test('bubble source follows the latest open bay and clears after repair',()=>{
  const m=integrity()
  assert.equal(leakBay(m),-1)
  breach(m,.95)
  assert.equal(leakBay(m),2)
  breach(m,0)
  const copy=structuredClone(m)
  assert.equal(leakBay(copy),0)
  assert(validIntegrity(copy))
  assert(!validIntegrity({...copy,latest:'unknown'}))
  run(copy,60,true)
  assert.equal(leakBay(copy),2)
  run(copy,60,true)
  assert.equal(leakBay(copy),-1)
  assert(validIntegrity(copy))
})

test('chart keeps module penalties and drainage when the helm shows another warning',()=>{
  const m=integrity()
  assert.equal(chartFaults(m,100),'')
  m.water=1
  assert.equal(chartFaults(m,100),'')
  assert.equal(chartFaults(m,80),'Draining')
  m.water=300
  assert.equal(chartFaults(m,100),'Draining')
  Object.assign(m,{drive:1,helm:2,trim:1})
  assert.equal(chartFaults(m,100),'Drive damaged · speed limited\nHelm failed · slow turns\nTrim damaged · depth locked')
  m.water=600
  assert.equal(chartFaults(m,100),'')
})
