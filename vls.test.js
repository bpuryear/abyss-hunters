import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'

function patrol(mission='sweep',second=false){
  const s=startCareerPatrol(mission,second)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.equal(order(s,key,value),true)
  }
  function wait(seconds){
    while(seconds-->0)step(s)
  }
  function identify(id){
    for(let i=0;i<4&&!s.battle.seen164[id];i++){
      issue('survey','Sonar')
      wait(12)
    }
    assert.equal(s.battle.seen164[id],true)
    issue('select',id)
  }
  function reload(){
    const replay=decodeBattle(encodeBattle(s,inputs),mission,second,false,false,false,false,[],false)
    assert.deepEqual(replay.state,s)
  }
  return {s,issue,wait,identify,reload}
}

test('VLS requires a reported listed enemy surface ship, including secondary targets',()=>{
  const {s,identify,issue}=patrol()
  issue('select','C05')
  assert.equal(order(s,'prepare','vls'),false)
  identify('C04')
  assert.equal(order(s,'prepare','vls'),false)
  issue('select',s.contacts.find(v=>v.role==='Traffic').id)
  assert.equal(order(s,'prepare','vls'),false)
  identify('C06')
  assert.equal(order(s,'prepare','vls'),false)
  const wolf=patrol('wolf')
  wolf.identify('C05')
  wolf.issue('prepare','vls')
  wolf.wait(8)
  wolf.issue('fire')
  wolf.wait(24)
  assert.equal(wolf.s.contacts.find(v=>v.id==='C05').loss,1)
  assert.equal(wolf.s.battle.secured,undefined)
  assert.equal(wolf.s.battle.ammo,6)
  assert.equal(wolf.s.battle.vlsSpent,true)
  wolf.reload()
})

test('one VLS round per departure survives cancellation and replay without spending torpedoes',()=>{
  const {s,identify,issue,wait,reload}=patrol()
  const b=s.battle,kelda=s.contacts.find(v=>v.id==='C05')
  const stock=[...b.wake.stock]
  identify('C05')
  issue('prepare','vls')
  issue('prepare','cancel')
  issue('prepare','vls')
  wait(7)
  assert.equal(order(s,'fire'),false)
  reload()
  wait(1)
  assert.equal(b.cue,'tubeReady')
  issue('select',s.contacts.find(v=>v.role==='Traffic').id)
  assert.equal(order(s,'fire'),false)
  issue('select','C05')
  issue('fire')
  assert.equal(b.committedKind,'vls')
  assert.equal(b.pending,s.time+24)
  assert.equal(b.wake.run.span,8)
  assert.equal(b.career.engagements[0].enemyAt,undefined)
  assert.equal(b.ammo,6)
  assert.deepEqual(b.wake.stock,stock)
  assert.equal(b.career.heavySpent,false)
  assert.equal(order(s,'prepare','single'),false)
  wait(23)
  assert.equal(kelda.loss,0)
  reload()
  wait(1)
  assert.equal(kelda.loss,1)
  assert.equal(b.cue,'impact')
  assert.equal(order(s,'prepare','vls'),false)
  reload()
  issue('prepare','single')
  wait(4)
  issue('fire')
  wait(36)
  assert.equal(kelda.loss,2)
  reload()
  const next=patrol('raider',true)
  next.identify('C05')
  next.issue('prepare','vls')
})

test('VLS can launch with an empty torpedo magazine',()=>{
  const {s,identify,issue,wait}=patrol('raider')
  identify('C05')
  s.battle.ammo=0
  s.battle.wake.stock.fill(0)
  assert.equal(order(s,'prepare','single'),false)
  issue('prepare','vls')
  wait(8)
  issue('fire')
  assert.equal(s.battle.ammo,0)
  assert.deepEqual(s.battle.wake.stock,[0,0,0])
})
