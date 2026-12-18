import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {respond} from './combat-watch.js'
import {order,step} from './sim.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchView} from './watch-view.js'

function patrol(){
  const s=startCareerPatrol('wolf')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value){
    assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  function wait(n){
    while(n--){
      step(s)
      respond(s)
    }
  }
  issue('depth',14)
  wait(24)
  issue('mast',true)
  wait(3)
  return {s,inputs,issue,wait}
}

test('only a fully raised mast can mark a whole bearing, with no contact or tactical changes',()=>{
  const {s,wait}=patrol()
  assert.equal(order(s,'markSight',0),false)
  wait(1)
  const before=structuredClone(s)
  for(const value of [null,{},[42,'C04'],42.5,'1',-1,360,NaN])
    assert.equal(order(s,'markSight',value),false)
  assert.deepEqual(s,before)
  assert.equal(order(s,'markSight',0),true)
  assert.equal(order(s,'markSight',359),true)
  before.battle.sights=[0,359].map(bearing=>({time:28,bearing,label:null,link:null}))
  assert.deepEqual(s,before)
  order(s,'mast',false)
  assert.equal(order(s,'markSight',0),false)
})

test('editing a guess and a public link preserves the original observation through replay',()=>{
  const {s,inputs,issue,wait}=patrol()
  wait(1)
  function reload(){
    const raw=encodeBattle(s,inputs)
    const replay=decodeBattle(raw,'wolf')
    assert.deepEqual(replay.state,s)
    assert.deepEqual(replay.inputs,inputs)
  }
  reload()
  assert.equal(Object.hasOwn(s.battle,'sights'),false)
  issue('markSight',96)
  issue('labelSight',[0,'Merchant'])
  issue('linkSight',[0,'G1'])
  reload()
  issue('linkSight',[0,'P8'])
  reload()
  issue('mast',false)
  wait(4)
  const before=structuredClone(s)
  assert.ok(s.contacts.some(v=>v.id==='C04'))
  assert.ok(!watchView(s).contacts.some(v=>v.id==='C04'))
  for(const value of [null,[],[0],[0,'C04'],[0,'P8','C04'],[1,'P8'],['0',null]])
    assert.equal(order(s,'linkSight',value),false)
  for(const value of [[0,'Petrel'],[0,{}],[0,'Merchant'],[-1,null]])
    assert.equal(order(s,'labelSight',value),false)
  assert.deepEqual(s,before)
  issue('labelSight',[0,'Escort'])
  issue('linkSight',[0,null])
  before.battle.sights=[{time:28,bearing:96,label:'Escort',link:null}]
  assert.deepEqual(s,before)
  reload()
  issue('labelSight',[0,null])
  reload()
})
