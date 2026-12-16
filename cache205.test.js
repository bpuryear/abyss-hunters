import test from 'node:test'
import assert from 'node:assert/strict'
import {busyJournal} from './busy202.js'
import {battleSnapshot,loadBattle,saveBattle,unchangedBattle,encodeBattle} from './single-check.js'

const primary='abyss.single.1',backup=primary+'.backup'
const earlier='[1,1987,1,[[0,"offshore",0],[0,"fire",null],[1,"beat",null]],1537126823]'
function memory(){
  const data=new Map([[primary,busyJournal],[backup,earlier]])
  return {
    getItem:key=>data.get(key)??null,
    setItem:(key,raw)=>data.set(key,raw),
    removeItem:key=>data.delete(key)
  }
}

function snapshot(slot){
  const {breaches:b,...rest}=slot
  const profile=new Float32Array(27)
  b.profile(profile)
  const path=Array.from({length:9},(_,i)=>b.atImpact(slot.state.time+1-i))
  return structuredClone({...rest,profile,path,scars:b.scars,opened:b.opened,closed:b.closed,strength:b.strength,silt:b.silt})
}

test('repeated loads isolate replay frames, command rows and breach samples',()=>{
  const db=memory()
  const live=loadBattle(db)
  const initial=snapshot(live)
  assert.ok(initial.profile.some(x=>x>0))
  const next=loadBattle(db)
  live.state.battle.convoy.members[0].x+=1
  live.inputs[0][1]='mutated'
  live.review.at(-1).completed[0]=true
  live.course[0].depth+=1
  live.previousPose.members[0].x+=1
  live.breaches.atImpact(live.state.time).x+=1
  live.breaches.scars.fill(9)
  live.breaches.silt.push({time:live.state.time})
  assert.deepEqual(snapshot(next),initial)
  // Exercise closure state as well as the public arrays.
  live.state.time++
  live.state.battle.own.helm=0
  live.breaches.sample(live.state)
  assert.notDeepEqual(snapshot(live),initial)
  assert.deepEqual(snapshot(next),initial)
  assert.deepEqual(snapshot(loadBattle(db)),initial)
})

test('a changed backup invalidates confirmation even if the loaded primary is unchanged',()=>{
  const db=memory()
  const {expected}=battleSnapshot(db)
  db.setItem(backup,'damaged')
  const {slot}=battleSnapshot(db)
  assert.equal(slot.raw,busyJournal)
  assert.equal(slot.recovered,false)
  assert.equal(saveBattle(slot.state,slot.inputs,expected,db),false)
  assert.equal(db.getItem(primary),busyJournal)
  assert.equal(db.getItem(backup),'damaged')
})

test('recovery follows current storage roles and rejects stale primary and backup swaps',()=>{
  const db=memory()
  const {slot,expected}=battleSnapshot(db)
  db.setItem(backup,slot.raw)
  db.setItem(primary,'broken')
  const recovered=battleSnapshot(db)
  assert.equal(recovered.slot.recovered,true)
  assert.equal(recovered.slot.raw,slot.raw)
  assert.equal(saveBattle(slot.state,slot.inputs,expected,db),false)
  db.setItem(primary,'broken again')
  assert.equal(saveBattle(slot.state,slot.inputs,recovered.expected,db),false)
  db.setItem(backup,earlier)
  const fallback=loadBattle(db)
  assert.equal(fallback.raw,earlier)
  assert.equal(fallback.state.time,1)
  assert.equal(fallback.recovered,true)
  db.setItem(primary,earlier)
  db.setItem(backup,busyJournal)
  assert.equal(loadBattle(db).recovered,false)
  assert.equal(saveBattle(slot.state,slot.inputs,recovered.expected,db),false)
  assert.equal(db.getItem(primary),earlier)
  assert.equal(db.getItem(backup),busyJournal)
})

test('verified summaries cannot authorize altered live state or alias the cached checkpoint',()=>{
  const db=memory()
  const {slot,expected}=battleSnapshot(db)
  assert.equal(unchangedBattle(expected,db),true)
  const summary=battleSnapshot(db,true).slot
  assert.deepEqual(summary.state,slot.state)
  summary.state.battle.convoy.members[0].x++
  summary.inputs[0][1]='changed'
  assert.deepEqual(battleSnapshot(db,true).slot.state,slot.state)
  assert.deepEqual(battleSnapshot(db,true).slot.inputs,slot.inputs)
  assert.equal(encodeBattle(slot.state,slot.inputs),busyJournal)
  slot.state.depth++
  assert.throws(()=>encodeBattle(slot.state,slot.inputs),/replay exactly/)
  assert.equal(saveBattle(slot.state,slot.inputs,expected,db),false)
  assert.equal(db.getItem(primary),busyJournal)
  db.setItem(backup,'broken')
  assert.equal(unchangedBattle(expected,db),false)
  db.setItem(backup,earlier)
  db.setItem(primary,earlier)
  assert.equal(unchangedBattle(expected,db),false)
  assert.equal(unchangedBattle(expected,{getItem(){throw Error('denied')}}),false)
})
