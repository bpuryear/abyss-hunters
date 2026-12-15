import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step,forecast} from './sim.js'
import {stormDrill} from './single-check.js'
import {commandWatch,stationWatch} from './command-watch.js'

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

function checkStation(s,passes){
  const before=structuredClone(s)
  const line=commandWatch(s)
  assert.deepEqual(line,stationWatch(s))
  assert.deepEqual(line.projection,forecast(s))
  assert.deepEqual(s,before)
  assert.equal(line.station,true)
  assert.equal(line.passes,passes)
  assert.equal(line.tone,passes?'normal':'warning')
  while(!s.result&&s.time<180)step(s)
  assert.equal(s.time,180)
  assert.deepEqual(line.fix,{x:s.x,y:s.y})
  assert.equal(line.gap,Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y))
  assert.equal(!!s.battle.secured,passes)
  assert.equal(stationWatch(s),undefined)
  return line
}

test('station readout opens with the dispatch, then yields to return or loss',()=>{
  const s=startEncounter(3,false,0,true,'ocean112')
  while(s.time<59)step(s)
  assert.equal(commandWatch(s),undefined)
  step(s)
  assert.equal(stationWatch({...s,single:false}),undefined)
  assert.equal(stationWatch({...s,result:'loss'}),undefined)
  assert.equal(stationWatch({...s,battle:{...s.battle,ocean112:false}}),undefined)
  const line=checkStation(s,false)
  assert.equal(line.title,'Recall · Beyond 900 m [W]')
  assert.equal(line.text,'03:00 · 834 m · Miss')
  assert.equal(commandWatch(s),undefined)
})

test('station check resolves consecutive seconds at braking and acceleration limits',()=>{
  for(const [seed,mode,at,speed] of [[3,undefined,155,16],[6,'auto',96,0]]){
    const s=startEncounter(seed,false,0,true,'ocean112',mode)
    while(s.time<at)step(s)
    const early=structuredClone(s)
    order(early,'speed',speed)
    checkStation(early,true)
    step(s)
    order(s,'speed',speed)
    checkStation(s,false)
  }
})

test('03:00 projection distinguishes stopping at W1 from sailing through it',()=>{
  const s=startEncounter(6,false,0,true,'ocean112','auto')
  while(s.time<61)step(s)
  for(const stop of [true,false]){
    const a=structuredClone(s)
    order(a,'waypoint',stop?[239,613,'stop']:[239,613])
    const line=checkStation(a,stop)
    assert.equal(line.title,'Relief · Within 900 m [W]')
    assert.equal(Math.ceil(line.gap),stop?730:1458)
  }
})

test('repair before handover predicts a stopped boat until the captain restarts',()=>{
  for(const seed of [3,45]){
    const s=startEncounter(seed,false,0,true,'ocean112','auto')
    order(s,'depth',0)
    while(s.time<61)step(s)
    order(s,'depth',38)
    order(s,'repair')
    assert.equal(s.repairing,60)
    const line=checkStation(s,seed===45)
    assert.equal(Math.ceil(line.gap),607)
    assert.equal(line.recall,seed===3)
  }
})
