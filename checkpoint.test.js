import test from 'node:test'
import assert from 'node:assert/strict'
import {advance, newFront} from './front.js'
import {campaignSlot, readFront, writeFront} from './checkpoint.js'
import {newTheatre, validFleet, nextDay} from './breakwater.js'

const key = 'abyss.line.1'
const backup = key + '.backup'
function memory() {
  const data = new Map()
  return {
    getItem:k=>data.get(k) ?? null,
    setItem:(k,v)=>data.set(k,v),
    removeItem:k=>data.delete(k)
  }
}

test('existing North Line JSON resumes with carried damage and a separate patrol slot',()=>{
  const db=memory(), c=newFront(141)
  assert.deepEqual(readFront(db),{front:null,recovered:false})
  db.setItem(key,JSON.stringify(c))
  db.setItem('abyss.1','manual patrol')
  assert.deepEqual(readFront(db),{front:c,recovered:false})
  const next=advance(c,2,{win:true,hull:72.5,repairs:1,ammo:4,
    systems:{drive:0,helm:1,trim:0,water:170,work:0}})
  assert.ok(writeFront(next,db))
  assert.deepEqual(readFront(db),{front:next,recovered:false})
  assert.equal(db.getItem('abyss.1'),'manual patrol')
  assert.deepEqual(JSON.parse(db.getItem(backup)),c)
})

test('reopening the board preserves the last distinct checkpoint across recovery',()=>{
  const db=memory(), c=newFront(), next=advance(c,0,null)
  assert.ok(writeFront(c,db))
  assert.ok(writeFront(next,db))
  assert.ok(writeFront(readFront(db).front,db))
  for (const raw of ['{',JSON.stringify({...next,turn:99}),null]) {
    if (raw===null) db.removeItem(key)
    else db.setItem(key,raw)
    assert.deepEqual(readFront(db),{front:c,recovered:true})
    assert.equal(db.getItem(key),raw)
    assert.ok(writeFront(c,db))
    assert.deepEqual(readFront(db),{front:c,recovered:false})
    assert.equal(db.getItem(backup),JSON.stringify(c))
  }
})

test('invalid and unserializable fronts never replace good data',()=>{
  const db=memory(), c=newFront()
  assert.ok(writeFront(c,db))
  const cycle={...c}
  cycle.self=cycle
  for (const bad of [null,cycle,{...c,report:'<img>'},{...c,systems:{drive:-1}},{...c,front:[0]}])
    assert.equal(writeFront(bad,db),false)
  assert.deepEqual(readFront(db),{front:c,recovered:false})
  db.setItem(key,'[]')
  db.setItem(backup,'broken')
  assert.deepEqual(readFront(db),{front:null,recovered:false})
})

test('denied reads, failed writes and a full quota leave the current front safe',()=>{
  const fail=()=>{throw new Error('unavailable')}
  const denied={getItem:fail,setItem:fail}
  const c=newFront(), next=advance(c,0,null)
  assert.deepEqual(readFront(denied),{front:null,recovered:false})
  assert.equal(writeFront(c,denied),false)
  for (const blocked of [backup,key]) {
    const db=memory()
    assert.ok(writeFront(c,db))
    const limited={...db,setItem:(k,v)=>k===blocked?fail():db.setItem(k,v)}
    assert.equal(writeFront(next,limited),false)
    assert.deepEqual(readFront(db),{front:c,recovered:false})
    assert.ok(writeFront(c,limited))
  }
})


const fleetKey='abyss.breakwater.1'
function fleet(storage,region){
  return campaignSlot(()=>newTheatre(1987,region),{
    key:fleetKey+(region===undefined?'':'.'+region),storage,
    accepts:c=>c.region===region&&validFleet(c)
  })
}
for(const [name,id,make,refit] of [
  ['North Line',key,storage=>campaignSlot(newFront,{storage}),c=>advance(c,0,null)],
  ['Breakwater',fleetKey,fleet,c=>nextDay(c,null)]
]){
  test(name+' previews cannot authorize a stale edit or debrief',()=>{
    const storage=memory(),a=make(storage),b=make(storage)
    const first=a.open().turn
    const second=refit(b.open().turn)
    assert.equal(b.save(second),true)
    const bytes=storage.getItem(id)
    const preview=a.preview()
    assert.deepEqual(preview.turn,second)
    assert.equal(a.changed(),true)
    assert.equal(a.save({...first,seed:11}),null)
    assert.equal(storage.getItem(id),bytes)
    const third=refit(second)
    assert.ok(b.save(third))
    assert.equal(preview.adopt(),false)
    assert.equal(a.save(first),null)
    assert.deepEqual(a.open().turn,third)
    assert.ok(a.save(refit(third)))
  })
  test(name+' can play locally when storage is full without overwriting another tab',()=>{
    const storage=memory(),b=make(storage)
    const first=b.open().turn
    const a=make({...storage,setItem:()=>{throw Error('full')}})
    a.open()
    const second=refit(first)
    assert.equal(a.save(second),false)
    assert.deepEqual(a.open().turn,second)
    assert.equal(storage.getItem(id),JSON.stringify(first))
    assert.ok(b.save({...first,seed:81}))
    assert.equal(a.save(second),null)
    assert.equal(a.open().turn.seed,81)
  })
}
test('recover North Line from a distinct backup and reject misplaced fleet saves',()=>{
  const storage=memory(),a=campaignSlot(newFront,{storage})
  const legacy=newFront(74)
  delete legacy.reserveUsed
  storage.setItem(backup,JSON.stringify(legacy))
  storage.setItem(key,JSON.stringify(newTheatre()))
  assert.deepEqual(a.open(),{turn:legacy,saved:true,recovered:true})
  assert.equal(storage.getItem(key),JSON.stringify(legacy))
  assert.equal(storage.getItem(backup),JSON.stringify(legacy))
  assert.equal(a.open().recovered,false)
  assert.equal(a.save(newTheatre()),false)
})
test('regional passage checkpoints reject stale pagehide writes and mismatched regions',()=>{
  const storage=memory(),a=fleet(storage,1),b=fleet(storage,1)
  const id=fleetKey+'.1'
  const misplaced=JSON.stringify(newTheatre(53,2))
  storage.setItem(id,misplaced)
  const first=a.open().turn
  assert.equal(first.region,1)
  assert.equal(storage.getItem(id),misplaced)
  first.voyage={job:0,route:null,elapsed:0}
  assert.ok(a.save(first))
  const elsewhere=fleet(storage,2)
  elsewhere.open()
  assert.equal(a.changed(),false)
  const other=b.open().turn
  other.voyage.elapsed=20
  assert.ok(b.save(other))
  first.voyage.elapsed=10
  assert.equal(a.save(first),null)
  assert.equal(a.open().turn.voyage.elapsed,20)
  assert.equal(storage.getItem(fleetKey),null)
})
