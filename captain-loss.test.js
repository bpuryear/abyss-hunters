import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newCaptain,nextCaptain,saveCaptain,loadCaptain,loseCommand,restoreEarlier,settleCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'

const {cases}=JSON.parse(readFileSync(new URL('./docs/evidence/service-ledger/report.json',import.meta.url)))
const from=raw=>loadCaptain({getItem:()=>raw})
const second=nextCaptain(from(cases[0].first).career,'replacement')
function voyage(c,checkpoint=60){
  let raw=null
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const s=startCareerPatrol(c.mission),inputs=[[0,'ocean207-2',0,'manual']]
  const advance=to=>{while(!s.result&&s.time<to){step(s);respond(s)}}
  advance(checkpoint)
  const prior=saveCaptain(c,s,inputs,null,store)
  assert.ok(prior.ok)
  for(const [key,value] of [['depth',220],['speed',0]]){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  advance(1500)
  assert.equal(s.result,'loss')
  assert.equal(s.hull,0)
  return {c,s,prior:prior.raw,store}
}

for(const c of [newCaptain('Reid','free'),second]){
  test('Loss ends '+c.mission+' until the earlier journal is deliberately restored',()=>{
    const {s,prior,store}=voyage(c)
    const before=from(prior)
    const result=loseCommand(c,s,prior,store)
    assert.ok(result.ok)
    const slot=loadCaptain(store)
    assert.deepEqual(slot.loss,{time:s.time,reason:s.reason})
    assert.deepEqual(slot.career,before.career)
    assert.equal(slot.ended,undefined)
    assert.equal(slot.replay,undefined)
    assert.equal(JSON.parse(slot.raw).journal,JSON.parse(prior).journal)
    assert.ok(!settleCaptain(c,s,slot.raw,store).ok)
    assert.ok(!endCaptain(c,s,slot.raw,store).ok)
    assert.ok(!loseCommand(c,s,slot.raw,store).ok)
    assert.equal(store.getItem(),slot.raw)
    assert.ok(restoreEarlier(slot.raw,store).ok)
    assert.deepEqual(loadCaptain(store).replay.state,before.replay.state)
    assert.equal(store.getItem(),prior)
    assert.ok(!restoreEarlier(prior,store).ok)
    assert.ok(loseCommand(before.career,s,prior,store).ok)
  })
}

test('Stale loss and rewind cannot replace another tab’s checkpoint',()=>{
  const {c,s,prior,store}=voyage(second)
  const saved=loseCommand(c,s,prior,store)
  assert.ok(saved.ok)
  store.setItem(null,cases[0].ending)
  assert.equal(restoreEarlier(saved.raw,store).reason,'changed')
  assert.equal(loseCommand(c,s,prior,store).reason,'changed')
  assert.equal(store.getItem(),cases[0].ending)
  assert.ok(loadCaptain(store).ended)
})

test('Corrupt loss, false loss, failed write and another captain never erase the checkpoint',()=>{
  const {c,s,prior,store}=voyage(second)
  for(const change of [{result:'ceasefire'},{result:'win'},{result:null},{hull:10},{time:60},{time:NaN},{reason:''}]){
    assert.ok(!loseCommand(c,{...s,...change},prior,store).ok)
  }
  assert.ok(!loseCommand({...c,name:'Somebody else'},s,prior,store).ok)
  const denied={...store,setItem:()=>{throw Error('quota')}}
  assert.equal(loseCommand(c,s,prior,denied).reason,'storage')
  assert.equal(store.getItem(),prior)
  const saved=loseCommand(c,s,prior,store)
  assert.equal(restoreEarlier(saved.raw,denied).reason,'storage')
  assert.equal(store.getItem(),saved.raw)
  const packet=JSON.parse(saved.raw)
  packet.loss.time++
  const changed=JSON.stringify(packet)
  assert.ok(from(changed).error)
  assert.ok(!restoreEarlier(changed,store).ok)
  assert.equal(store.getItem(),saved.raw)
})
