import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {respond} from './combat-watch.js'
import {scopeDepth} from './mast-watch.js'
import {order,step} from './sim.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'

function wait(s,n){
  while(n--){
    step(s)
    respond(s)
  }
}

test('only wartime Trafalgar has a scope order, and actual depth gates raising',()=>{
  const s=startCareerPatrol('wolf')
  assert.equal(scopeDepth(s),14)
  order(s,'depth',14)
  wait(s,23)
  assert.equal(s.depth,15)
  assert.equal(order(s,'mast',true),false)
  wait(s,1)
  assert.equal(s.depth,14)
  for(const value of [false,undefined,1,'true',null])assert.equal(order(s,'mast',value),false)
  assert.equal(Object.hasOwn(s.battle,'mast'),false)
  for(const region of [0,1,3,99,undefined]){
    s.battle.c.region=region
    assert.equal(scopeDepth(s),null)
    assert.equal(order(s,'mast',true),false)
  }
  const civilian=startCareerPatrol('ferry')
  civilian.depth=0
  for(const other of [civilian,{}]){
    assert.equal(scopeDepth(other),null)
    assert.equal(order(other,'mast',true),false)
  }
})

test('reversing retains travel and replay restores each direction and both stops',()=>{
  let s=startCareerPatrol('wolf')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value){
    if(key==='mast')assert.equal(order(s,key,value),true)
    else order(s,key,value)
    record(inputs,s,key,value)
  }
  function reload(){
    const raw=encodeBattle(s,inputs)
    const replay=decodeBattle(raw,'wolf')
    assert.deepEqual(replay.inputs,inputs)
    assert.deepEqual(replay.state,s)
    s=replay.state
  }
  issue('depth',14)
  wait(s,24)
  reload()
  assert.equal(Object.hasOwn(s.battle,'mast'),false)
  issue('mast',true)
  assert.equal(order(s,'mast',true),false)
  wait(s,2)
  reload()
  assert.deepEqual(s.battle.mast,{travel:2,raising:true})
  issue('mast',false)
  wait(s,1)
  reload()
  assert.deepEqual(s.battle.mast,{travel:1,raising:false})
  issue('mast',true)
  for(const travel of [2,3,4,4]){
    wait(s,1)
    assert.deepEqual(s.battle.mast,{travel,raising:true})
  }
  reload()
  issue('depth',38)
  assert.equal(s.battle.mast.raising,true)
  for(const travel of [3,2,1,0,0]){
    wait(s,1)
    assert.deepEqual(s.battle.mast,{travel,raising:false})
    assert.equal(order(s,'mast',true),false)
  }
  reload()
  assert.deepEqual(inputs.filter(row=>row[1]==='mast'),[[24,'mast',true],[26,'mast',false],[27,'mast',true]])
})

test('diving through 14 m reverses a partial raise without auto-raising on return',()=>{
  const s=startCareerPatrol('wolf')
  order(s,'depth',13)
  wait(s,25)
  assert.equal(order(s,'mast',true),true)
  order(s,'depth',15)
  wait(s,1)
  assert.deepEqual(s.battle.mast,{travel:1,raising:true})
  wait(s,1)
  assert.deepEqual(s.battle.mast,{travel:0,raising:false})
  order(s,'depth',14)
  wait(s,4)
  assert.deepEqual(s.battle.mast,{travel:0,raising:false})
})
