import test from 'node:test'
import assert from 'node:assert/strict'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {startCareerPatrol} from './captain-patrol.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {reportCovers} from './contact-watch.js'
import {available} from './breakwater.js'
import {reportRows} from './ledger166.js'

function patrol(){
  const s=startCareerPatrol('raider')
  const b=s.battle,inputs=[[0,'ocean207-2',0,'manual']]
  const ship=s.contacts.find(v=>v.id==='C05')
  function issue(key,value){
    if(key==='select')b.selected=value
    else assert.equal(order(s,key,value),true)
    record(inputs,s,key,value)
  }
  function wait(n){
    while(n--){step(s);respond(s)}
  }
  function verify(){
    const copy=decodeBattle(encodeBattle(s,inputs),'raider')
    assert.deepEqual(copy.state,s)
    return copy.state
  }
  issue('chooseRound','heavy')
  assert.equal(b.prepared,undefined)
  assert.equal(b.ammo,6)
  assert.equal(order(s,'updateContact','C05'),false)
  issue('survey','Sonar')
  wait(12)
  issue('select','C05')
  return {s,b,ship,issue,wait,verify}
}

test('track refresh occupies the watch, survives replay and stays on the chosen ship',()=>{
  const {s,b,ship,issue,wait,verify}=patrol()
  wait(155)
  assert.equal(reportCovers(s,ship,24),true)
  for(const left of [24,23]){
    wait(1)
    assert.equal(b.reportUntil.C05-s.time,left)
    assert.equal(reportCovers(s,ship,24),false)
    assert.equal(reportCovers(s,ship,4),true)
  }
  issue('updateContact','C05')
  assert.equal(reportCovers(s,ship,24),true)
  assert.equal(order(s,'survey','Sonar'),false)
  issue('select','P8')
  wait(5)
  verify()
  wait(7)
  assert.equal(b.reportUntil.C05-s.time,180)
  assert.equal(b.selected,'P8')
  assert.equal(b.choice,'heavy')
  assert.equal(reportRows(s)[0].station,'Track')
  assert.equal(b.reports166[1].time,12)
  assert.equal(order(s,'updateContact','P8'),false)
  assert.equal(order(s,'prepare','heavy'),false)
  issue('select','C05')
  issue('prepare','heavy')
  issue('select','P8')
  wait(24)
  assert.equal(order(s,'fire'),false)
  assert.equal(b.prepared.id,'C05')
  assert.equal(b.ammo,6)
  verify()
})

test('an unlisted escort report can be kept current without enabling fire',()=>{
  const {s,b,issue,wait,verify}=patrol()
  for(let i=0;i<3&&!b.seen164.C06;i++){
    issue('survey','Sonar')
    wait(12)
  }
  issue('select','C06')
  issue('updateContact','C06')
  wait(12)
  assert.equal(b.reportUntil.C06-s.time,180)
  assert.equal(available(s,s.contacts.find(v=>v.id==='C06')),false)
  assert.equal(order(s,'prepare','single'),false)
  verify()
})

test('a late or stale request grants no extra time and the unspent choice survives expiry',()=>{
  const {s,b,issue,wait,verify}=patrol()
  wait(168)
  assert.equal(order(s,'updateContact','C05'),false)
  wait(12)
  assert.equal(b.selected,null)
  assert.equal(b.choice,'heavy')
  assert.ok(reportRows(s)[0].expired)
  assert.equal(order(s,'updateContact','C05'),false)
  assert.equal(order(s,'chooseRound','invalid'),false)
  issue('chooseRound','single')
  verify()
  assert.equal(order(startCareerPatrol('ferry'),'chooseRound','single'),false)
})

for(const [kind,seconds] of [['vls',8],['heavy',24]]){
  test(kind+' becomes ready and expires on schedule while inspecting Traffic after reload',()=>{
    const {s,b,issue,wait,verify}=patrol()
    const traffic=s.contacts.find(v=>v.role==='Traffic')
    const expiry=b.reportUntil.C05
    wait(expiry-s.time-seconds-2)
    issue('prepare',kind)
    const readyAt=s.time+seconds
    issue('select',traffic.id)
    wait(seconds-1)
    const restored=verify(),watch=restored.battle
    assert.notEqual(watch.cue,'tubeReady')
    assert.deepEqual(watch.prepared,{id:'C05',kind,readyAt})
    step(restored)
    assert.equal(watch.cue,'tubeReady')
    assert.equal(watch.selected,traffic.id)
    assert.equal(order(restored,'fire'),false)
    step(restored)
    assert.equal(watch.prepared.id,'C05')
    step(restored)
    assert.equal(restored.time,expiry)
    assert.equal(watch.prepared,undefined)
    assert.equal(watch.selected,traffic.id)
    assert.equal(watch.ammo,6)
    assert.ok(!watch.vlsSpent&&!watch.career.heavySpent)
  })
}
