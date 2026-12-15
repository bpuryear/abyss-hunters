import test from 'node:test'
import assert from 'node:assert/strict'
import {guardedSave} from './save-lock.js'
import {loadBattle,saveBattle} from './single-check.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {sortie} from './sim.js'

const battle=seed=>prepareCrossing(sortie(newTheatre(seed,2),0))

test('another tab cannot save during rotation or reuse a stale confirmation later',async()=>{
  let held=false,attempt,conflicts=0
  const requests=[]
  const locks={async request(name,options,run){
    requests.push([name,options])
    if(held){conflicts++;return run(null)}
    held=true
    try{return await run({name})}
    finally{held=false}
  }}
  const data=new Map()
  const db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
  const first=battle(1),second=battle(2),third=battle(3)
  assert.equal(saveBattle(first,[],undefined,db),true)
  const expected=loadBattle(db).raw
  const duringRotation={...db,setItem(k,v){
    db.setItem(k,v)
    if(k.endsWith('.backup')){
      attempt=guardedSave(()=>saveBattle(second,[],expected,db),locks)
    }
  }}
  assert.equal(await guardedSave(()=>saveBattle(third,[],expected,duringRotation),locks),true)
  assert.equal(await attempt,false)
  assert.equal(conflicts,1)
  assert.equal(await guardedSave(()=>saveBattle(second,[],expected,db),locks),false)
  assert.equal(requests.length,3)
  for(const request of requests)assert.deepEqual(request,['abyss.single.1',{ifAvailable:true}])
  assert.deepEqual(loadBattle(db).state,third)
  assert.equal(db.getItem('abyss.single.1.backup'),expected)
})

test('without Web Locks the existing synchronous save runs immediately once',async()=>{
  let writes=0
  const result=guardedSave(()=>{writes++;return true},null)
  assert.equal(writes,1)
  assert.equal(await result,true)
  assert.equal(await guardedSave(()=>false,null),false)
  assert.equal(await guardedSave(()=>{throw Error('Storage unavailable')},null),false)
})

test('request failures and contention never invoke an unlocked fallback',async()=>{
  let writes=0
  for(const locks of [
    {request(){throw Error('Access denied')}},
    {async request(){throw Error('Rejected request')}},
    {request(name,options,run){return run(null)}},
    {}
  ])assert.equal(await guardedSave(()=>{writes++;return true},locks),false)
  assert.equal(writes,0)
})

test('failed writes inside a lock are never retried',async()=>{
  let writes=0
  const locks={request(name,options,run){return run({name})}}
  assert.equal(await guardedSave(()=>{writes++;throw Error('Quota')},locks),false)
  assert.equal(writes,1)
})
