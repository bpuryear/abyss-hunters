import test from 'node:test'
import assert from 'node:assert/strict'
import {advance, newFront} from './front.js'
import {readFront, writeFront} from './checkpoint.js'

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
