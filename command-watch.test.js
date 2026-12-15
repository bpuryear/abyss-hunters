import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step,forecast} from './sim.js'
import {stormDrill} from './single-check.js'
import {commandWatch} from './command-watch.js'

test('North return separates missing entry, insufficient hold and a viable order',()=>{
  const s=startEncounter(63,false,0,true,'ocean112')
  assert.equal(commandWatch(s),undefined)
  while(s.time<332)step(s)
  for(const [key,message,end,credit] of [
    [null,'North · No entry by 22:00',1320,0],
    ['speed','North · No entry by 22:00',1320,0],
    ['guide','North · Est. hold end 20:56',1256,12],
    ['divert','Outer · No hold by 22:00',1320,62]
  ]){
    const a=structuredClone(s)
    if(key)order(a,key,16)
    const before=structuredClone(a)
    const line=commandWatch(a)
    assert.deepEqual(a,before)
    assert.equal(line.text,message)
    assert.deepEqual(line.projection,forecast(a))
    while(!a.result&&a.time<a.deadline)step(a)
    assert.equal(a.time,end)
    assert.equal(a.battle.plan.seconds,credit)
    assert.equal(a.result,key==='guide'?'win':'loss')
    assert.equal(commandWatch(a),undefined)
  }
})

test('Gale distinguishes limited, waiting and resumed orders',()=>{
  const {state:s}=stormDrill()
  assert.equal(commandWatch(s).title,'Sable · Auto · 14 kn limit')
  order(s,'repairResume')
  while(s.time<299)step(s)
  assert.equal(commandWatch(s).title,'Sable · Auto · 16 kn at 05:00')
  assert.equal(commandWatch(s).text,'North · Est. hold end 21:33')
  step(s)
  assert.equal(commandWatch(s).title,'Sable · Auto · 16 kn set')
})
