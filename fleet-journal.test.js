import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

function advance(state,time){
  while(state.time<time){
    assert.ok(!state.result)
    step(state)
    respond(state)
  }
}

test('fleet drill replays both passages and all helm choices across two checkpoints',()=>{
  for(const [seed,outer,watch,helm] of [[1987,false,0],[6,true,1,'auto'],[7,false,2,'manual']]){
    const live=startEncounter(seed,outer,watch,true,'fleetClash',helm)
    assert.ok(live.battle.clash)
    live.battle.wake.automatic=true
    const opening=[0,'fleetClash',watch*2+Number(outer)]
    if(helm)opening.push(helm)
    let inputs=[opening],state=live
    for(const time of [60,95]){
      advance(live,time)
      if(state!==live)advance(state,time)
      const raw=encodeBattle(state,inputs)
      assert.equal(JSON.parse(raw)[0],105)
      const resumed=decodeBattle(raw)
      assert.deepEqual(resumed.state,live)
      assert.deepEqual(resumed.inputs,inputs)
      state=resumed.state
      inputs=resumed.inputs
      if(time===60){
        const id=live.contacts[0].id
        record(inputs,state,'select',id)
        state.battle.selected=live.battle.selected=id
      }
    }
  }
})

test('prior coastal journals keep the original opening without a fleet clash',()=>{
  for(const raw of ['[1,1987,0,[[0,"plan",0,"manual"]],3796630176]',
                    '[51,1987,0,[[0,"offshore",5,"auto"]],1354149960]']){
    const {state,inputs}=decodeBattle(raw)
    assert.equal(state.battle.clash,undefined)
    assert.equal(encodeBattle(state,inputs),raw)
  }
})

test('a fleet opening cannot be substituted for an older departure or vice versa',()=>{
  for(const [version,key] of [[51,'fleetClash'],[55,'fleetClash'],[105,'offshore'],[105,'ocean207-0']]){
    const fields=[version,7,0,[[0,key,0,'manual']]]
    let hash=2166136261
    for(const c of JSON.stringify(fields))hash=Math.imul(hash^c.charCodeAt(0),16777619)
    assert.equal(decodeBattle(JSON.stringify([...fields,hash>>>0])),null)
  }
})
