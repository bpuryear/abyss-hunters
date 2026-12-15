import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,retryAt,record} from './single-check.js'
import {reviewFrame} from './review.js'

// A valid checksum alone cannot authorize an altered brief or an invalid clock.
function packet(version,time,inputs){
  const data=[version,385,time,inputs]
  let check=2166136261
  for(const c of JSON.stringify(data))check=Math.imul(check^c.charCodeAt(0),16777619)
  return JSON.stringify([...data,check>>>0])
}
for(const [mode,version] of [['relief',6],['recall',7]]){
  test(mode+' · journal reconstructs both sides of updated orders and handover',()=>{
    const state=startEncounter(385,true,1,true,mode,'auto')
    const inputs=[[0,mode,3,'auto']]
    const frames=[reviewFrame(state)]
    function speed(kn){
      order(state,'speed',kn)
      record(inputs,state,'speed',kn)
    }
    for(const time of [0,59,60,61,179,180,181]){
      while(state.time<time){
        assert.ok(!state.result)
        step(state)
        respond(state)
        frames.push(reviewFrame(state))
      }
      const raw=encodeBattle(state,inputs)
      assert.equal(JSON.parse(raw)[0],version)
      const restored=decodeBattle(raw)
      assert.deepEqual(restored.state,state)
      assert.deepEqual(restored.review,frames)
      assert.equal(restored.state.battle.duty.mode,mode)
      assert.equal(restored.state.battle.secured,time>=180?180:undefined)
      if(time===0)speed(mode==='relief'?0:16)
      if(time===60)speed(mode==='relief'?1:18)
    }
    while(!state.result){
      step(state)
      respond(state)
    }
    for(const t of [0,60,180]){
      const branch=retryAt(state,inputs,frames[t])
      assert.equal(branch.state.battle.duty.mode,mode)
      assert.deepEqual(branch.inputs,inputs.filter(([time],i)=>i===0||time<t))
      assert.equal(branch.state.time,t)
      assert.deepEqual(branch.review,frames.slice(0,t+1))
      assert.ok(encodeBattle(branch.state,branch.inputs))
    }
  })
  test(mode+' · explicit and default departures are preserved, altered headers and terminal journals rejected',()=>{
    for(const helm of [undefined,'manual','auto']){
      const opening=helm?[0,mode,0,helm]:[0,mode,0]
      const state=startEncounter(385,false,0,true,mode,helm)
      assert.deepEqual(decodeBattle(packet(version,0,[opening])).state,state)
      assert.equal(encodeBattle(state,[opening]),packet(version,0,[opening]))
    }
    for(const wrong of [1,2,3,4,5,version===6?7:6,8])assert.equal(decodeBattle(packet(wrong,0,[[0,mode,0]])),null)
    for(const inputs of [[],[[1,mode,0]],[[0,mode,-1]],[[0,mode,6]],[[0,mode,0,'other']],[[0,'crossing',1]],[[0,mode,0],[1,mode,0]]]){
      assert.equal(decodeBattle(packet(version,1,inputs)),null)
    }
    const failed=[[0,mode,1,'auto'],[0,'speed',mode==='relief'?16:0]]
    assert.ok(decodeBattle(packet(version,179,failed)))
    assert.equal(decodeBattle(packet(version,180,failed)),null)
  })
}
