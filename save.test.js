import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,nextPatrol,sortie} from './sim.js'
import {newFront} from './front.js'
import {savePatrol,loadPatrol,decodeDock,patrolSnapshot,unchangedPatrol} from './save.js'

function storage() {
  const data = new Map()
  return {getItem:key=>data.get(key) ?? null, setItem:(key,value)=>data.set(key,value)}
}

test('original JSON slot upgrades and follows the same simulation',()=>{
  const db=storage(), s=create()
  for(let i=0;i<900;i++) step(s)
  delete s.rescue
  delete s.rescued
  db.setItem('abyss.1', JSON.stringify(s))
  const {state,recovered}=loadPatrol(db)
  assert.equal(recovered,false)
  Object.assign(s,{rescue:null,rescued:0})
  while (!s.result && s.time<2700) {step(s);step(state)}
  assert.deepEqual(state,s)
})

test('diversion progress round trips and previous distinct save survives corruption',()=>{
  const db=storage(), s=create()
  s.phase='escape'
  s.rescue={x:3350,y:4950,radius:550,name:'Runa survivors',active:true,ready:true,seconds:52,total:90,count:6}
  s.rescued=0
  assert.ok(savePatrol(s,db))
  const first=structuredClone(s)
  s.rescue.seconds=90
  s.rescued=6
  assert.ok(savePatrol(s,db))
  assert.ok(savePatrol(s,db))
  assert.deepEqual(loadPatrol(db),{state:s,recovered:false})
  db.setItem('abyss.1','{')
  assert.deepEqual(loadPatrol(db),{state:first,recovered:true})
  assert.ok(savePatrol(s,db))
  db.setItem('abyss.1','{}')
  assert.deepEqual(loadPatrol(db),{state:first,recovered:true})
})

test('invalid simulation data and markup fail closed on read and write',()=>{
  for(const alter of [
    s=>s.world.vessels.pop(), s=>s.world.ai.goal.x=null,
    s=>s.log.push('<img onerror=alert(1)>'), s=>s.contacts[0].name='&lt;',
    s=>s.hull=Infinity, s=>s.rescue={}, s=>s.progress=-1,
    s=>s.targetSpeed=120, s=>s.goal.radius=0, s=>s.log='lost'
  ]) {
    const db=storage(), s=create()
    alter(s)
    assert.equal(savePatrol(s,db),false)
    db.setItem('abyss.1',JSON.stringify(s))
    assert.deepEqual(loadPatrol(db),{state:null,recovered:false})
  }
})

test('denied storage and exhausted quota do not throw or discard the primary',()=>{
  const fail=()=>{throw new Error('storage unavailable')}
  const denied={getItem:fail,setItem:fail}
  assert.equal(savePatrol(create(),denied),false)
  assert.equal(loadPatrol(denied).state,null)
  const db=storage(), s=create()
  assert.ok(savePatrol(s,db))
  step(s)
  db.setItem=fail
  assert.equal(savePatrol(s,db),false)
  assert.equal(loadPatrol(db).state.time,0)
})

// One tick before a successful rendezvous. Exercise the simulation's actual
// terminal state, keeping the route and timing tests in sim.test.js.
function arrival() {
  const s=create(1746340732)
  Object.assign(s,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,
    goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
  step(s)
  assert.equal(s.result,'win')
  return s
}

test('dock admits only completed first patrols with valid carryover',()=>{
  const first=arrival()
  assert.deepEqual(decodeDock(JSON.stringify(first)),first)
  for(const bad of [create(), {...first,result:'loss'}, {...first,hull:0},
    {...first,rescued:7}, {...first,repairs:-1}, {...first,time:2700},
    {...first,log:['<script>']}, {...nextPatrol(first,'yard'),result:'win'}])
    assert.equal(decodeDock(JSON.stringify(bad)),null)
  assert.equal(decodeDock('{'),null)
})

test('both refits continue deterministically after saving and loading',()=>{
  for(const refit of ['rush','yard']) {
    const s=nextPatrol(arrival(),refit), db=storage()
    for(let i=0;i<120;i++) step(s)
    assert.equal(s.result,null)
    assert.ok(savePatrol(s,db))
    const {state,recovered}=loadPatrol(db)
    assert.equal(recovered,false)
    assert.deepEqual(state,s)
    while(!s.result && s.time<s.deadline) {step(s);step(state)}
    assert.deepEqual(state,s)
  }
})

test('invalid follow-up state falls back to an intact Glass Tide checkpoint',()=>{
  const db=storage(), first=create()
  assert.ok(savePatrol(first,db))
  assert.ok(savePatrol(nextPatrol(arrival(),'rush'),db))
  for(const alter of [
    op=>op.prior.seed++, op=>op.prior.hull=-1, op=>op.refit='missing',
    op=>op.gates.pop(), op=>op.gates[0].by=0, op=>op.leg=1, op=>op.ferryLeg=3,
    op=>op.seconds=op.hold, op=>op.hold=0
  ]) {
    const s=nextPatrol(arrival(),'rush')
    alter(s.operation)
    assert.equal(savePatrol(s,db),false)
    db.setItem('abyss.1',JSON.stringify(s))
    assert.deepEqual(loadPatrol(db),{state:first,recovered:true})
  }
})

test('the final survey second survives a reload at both gates',()=>{
  const s=nextPatrol(arrival(),'yard'), db=storage()
  for (const gate of s.operation.gates) {
    Object.assign(s,{x:gate.x,y:gate.y,speed:10,targetSpeed:10,depth:20,targetDepth:20})
    for(let i=1;i<s.operation.hold;i++) step(s)
    assert.equal(s.operation.seconds,s.operation.hold-1)
    assert.ok(savePatrol(s,db))
    const {state}=loadPatrol(db)
    step(s)
    step(state)
    assert.deepEqual(state,s)
  }
  assert.equal(s.phase,'escort')
  assert.ok(savePatrol(s,db))
  assert.deepEqual(loadPatrol(db).state,s)
})

test('the ferry timetable can extend past the player clock for a synthetic early departure',()=>{
  const early={...arrival(),seed:11,time:1}
  const s=nextPatrol(early,'rush'), db=storage()
  assert.ok(s.operation.gates[1].by>s.deadline)
  assert.ok(savePatrol(s,db))
  assert.deepEqual(loadPatrol(db).state,s)
})

test('patrol preview checks both original slots even when recovering a backup',()=>{
  const db=storage(), state=create()
  const empty=patrolSnapshot(db)
  assert.ok(unchangedPatrol(empty,db))
  assert.ok(savePatrol(state,db))
  assert.equal(unchangedPatrol(empty,db),false)
  step(state)
  assert.ok(savePatrol(state,db))
  db.setItem('abyss.1','damaged')
  const backup=patrolSnapshot(db)
  assert.ok(backup.recovered)
  assert.equal(backup.state.time,0)
  assert.ok(unchangedPatrol(backup,db))
  db.setItem('abyss.1','different damage')
  assert.equal(unchangedPatrol(backup,db),false)
  const reviewed=patrolSnapshot(db)
  db.setItem('abyss.1.backup',JSON.stringify(state))
  assert.equal(unchangedPatrol(reviewed,db),false)
  const denied={getItem(){throw new Error('denied')}}
  assert.ok(patrolSnapshot(denied).unavailable)
  assert.equal(unchangedPatrol(reviewed,denied),false)
})

test('North Line accepts cross-engine rounding but keeps each saved goal exact',()=>{
  const s=sortie(newFront(),0),db=storage()
  const stop=s.battle.plan.stops[0]
  // Rime, series 1987, turn one. Node and Chromium differ by one ULP.
  stop.x-=2**-45
  s.goal.x=stop.x
  assert.ok(savePatrol(s,db))
  assert.deepEqual(loadPatrol(db).state,s)
  s.goal.x+=2**-45
  assert.equal(savePatrol(s,db),false)
  s.goal.x=stop.x
  stop.hold++
  assert.equal(savePatrol(s,db),false)
  stop.hold--
  stop.y+=0.001
  s.goal.y=stop.y
  assert.equal(savePatrol(s,db),false)
  assert.equal(loadPatrol(db).state.goal.x,stop.x)
})
