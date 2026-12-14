import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from './sim.js'
import {savePatrol,loadPatrol} from './save.js'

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
