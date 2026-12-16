import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {sortie} from './sim.js'
import {rejectedJournal,battleSnapshot,loadBattle,saveBattle,encodeBattle} from './single-check.js'

const primary='abyss.single.1', backup=primary+'.backup'
const battle=seed=>prepareCrossing(sortie(newTheatre(seed,2),0))
function memory(){
  const data=new Map()
  return {
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,String(value)),
    removeItem:key=>data.delete(key)
  }
}
function save(db,seed,expected){
  const state=battle(seed)
  assert.equal(saveBattle(state,[],expected,db),true)
  const raw=encodeBattle(state,[])
  assert.equal(db.getItem(primary),raw)
  assert.equal(loadBattle(db).recovered,false)
  return raw
}

test('Single rotates the last distinct save and leaves patrol and campaign alone',()=>{
  const db=memory()
  db.setItem('abyss.1','manual patrol')
  db.setItem('abyss.line.1','campaign')
  assert.deepEqual(loadBattle(db),{invalid:false})
  const first=save(db,0)
  assert.equal(db.getItem(backup),null)
  const second=save(db,1,first)
  save(db,1,second)
  assert.equal(db.getItem(backup),first)
  save(db,2,second)
  assert.equal(db.getItem(backup),second)
  assert.equal(db.getItem('abyss.1'),'manual patrol')
  assert.equal(db.getItem('abyss.line.1'),'campaign')
})

test('Single recovers missing, truncated and checksum-damaged saves without overwriting the good backup',()=>{
  for(const kind of ['missing','truncated','checksum']){
    const db=memory(),first=save(db,1),second=save(db,2,first)
    if(kind==='missing')db.removeItem(primary)
    if(kind==='truncated')db.setItem(primary,second.slice(0,-1))
    if(kind==='checksum'){
      const packet=JSON.parse(second)
      packet[1]++
      db.setItem(primary,JSON.stringify(packet))
    }
    const damaged=db.getItem(primary)
    const restored=loadBattle(db)
    assert.equal(restored.recovered,true)
    assert.equal(restored.raw,first)
    assert.deepEqual(restored.state,battle(1))
    assert.equal(db.getItem(primary),damaged)
    save(db,3,restored.raw)
    assert.equal(db.getItem(backup),first)
  }
})

test('Single distinguishes an empty slot from corruption and prioritizes a valid primary',()=>{
  const db=memory()
  db.setItem(backup,'not JSON')
  assert.deepEqual(loadBattle(db),{invalid:true})
  const first=save(db,7,battleSnapshot(db).expected)
  assert.equal(loadBattle(db).raw,first)
  db.setItem(primary,'[]')
  assert.deepEqual(loadBattle(db),{invalid:true})
})

test('Single refuses stale writes from blank, superseded and recovered sessions before any write',()=>{
  const db=memory(),first=save(db,11),second=save(db,12,first)
  db.setItem(primary,'[')
  const recovered=loadBattle(db)
  assert.equal(recovered.recovered,true)
  const current=save(db,13,recovered.raw)
  let writes=0
  const observed={...db,setItem(...args){writes++;db.setItem(...args)}}
  for(const stale of [undefined,second,recovered.raw])
    assert.equal(saveBattle(battle(14),[],stale,observed),false)
  assert.equal(writes,0)
  assert.equal(db.getItem(primary),current)
  assert.equal(db.getItem(backup),first)
})

test('Single keeps the current save readable if either write exceeds quota',()=>{
  for(const blocked of [backup,primary]){
    const db=memory(),first=save(db,5),current=save(db,6,first)
    const limited={...db,setItem(key,value){
      if(key===blocked)throw new DOMException('Storage full','QuotaExceededError')
      db.setItem(key,value)
    }}
    assert.equal(saveBattle(battle(7),[],current,limited),false)
    assert.equal(loadBattle(db).raw,current)
    assert.equal(loadBattle(db).recovered,false)
    assert.equal(db.getItem(backup),first)
  }
})

test('Single reports denied reads and failed readback without claiming success',()=>{
  let writes=0
  const denied={getItem(){throw new Error('Unavailable')},setItem(){writes++}}
  assert.deepEqual(loadBattle(denied),{unavailable:true})
  assert.equal(saveBattle(battle(1),[],undefined,denied),false)
  assert.equal(writes,0)
  const db=memory(),first=save(db,1)
  const ignored={...db,setItem(key,value){if(key!==primary)db.setItem(key,value)}}
  assert.equal(saveBattle(battle(2),[],first,ignored),false)
  assert.equal(loadBattle(db).raw,first)
})

test('a new unreadable journal blocks an unconfirmed save into a previously empty slot',()=>{
  for(const key of [primary,backup]){
    const db=memory(),blank=battleSnapshot(db)
    db.setItem(key,'')
    assert.equal(saveBattle(battle(1),[],blank.expected,db),false)
    assert.equal(saveBattle(battle(1),[],undefined,db),false)
    assert.equal(db.getItem(key),'')
  }
})

test('replacing unreadable data requires confirmation of both original strings',()=>{
  for(const key of [primary,backup]){
    const db=memory()
    db.setItem(primary,'[')
    db.setItem(backup,'broken')
    const {slot,expected}=battleSnapshot(db)
    assert.equal(slot.invalid,true)
    db.setItem(key,'changed')
    let writes=0
    assert.equal(saveBattle(battle(2),[],expected,{...db,setItem(){writes++}}),false)
    assert.equal(writes,0)
    save(db,2,battleSnapshot(db).expected)
  }
})

test('a stale confirmation cannot replace a changed primary or backup behind the same decoded slot',()=>{
  for(const recovered of [true,false]){
    const db=memory(),first=save(db,1)
    save(db,2,first)
    if(recovered)db.setItem(primary,'bad')
    const {slot,expected}=battleSnapshot(db)
    assert.equal(slot.recovered,recovered)
    db.setItem(recovered?primary:backup,'changed')
    assert.equal(loadBattle(db).raw,slot.raw)
    assert.equal(saveBattle(battle(3),[],expected,db),false)
    save(db,3,battleSnapshot(db).expected)
    assert.equal(db.getItem(backup),slot.raw)
  }
})

test('rejected checkpoints explain recovery failures without echoing stored text',()=>{
  assert.equal(rejectedJournal(null),'No checkpoint found.')
  assert.equal(rejectedJournal('<script>'),'Checkpoint data is damaged.')
  assert.equal(rejectedJournal('{}'),'Checkpoint format is unreadable.')
  assert.equal(rejectedJournal('[500,1,0,[],1]'),'Unsupported checkpoint version.')
  assert.equal(rejectedJournal('[103,1,0,[],1]'),'Checkpoint integrity check failed.')
  assert.equal(rejectedJournal('x'.repeat(800000)),'Checkpoint exceeds the size limit.')
})
