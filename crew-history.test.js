import test from 'node:test'
import assert from 'node:assert/strict'
import {crewChanges,crewRows,crewCaption} from './crew-history.js'
import {crewDrill,encodeBattle,decodeBattle,record} from './single-check.js'
import {closingPatch,reviewFrame} from './review.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {damageSheet} from './damage-sheet.js'
import {supportReadout} from './support-readout.js'

function advance({state:s,review},end){
  while(s.time<end){
    assert.ok(!s.result)
    const expiry=closingPatch(s)
    step(s)
    respond(s)
    review.push(reviewFrame(s,expiry))
  }
}
function assign({state:s,inputs},key,value=null){
  assert.ok(order(s,key,value))
  record(inputs,s,key,value)
}

test('Drill starts on an actual water hold and records the subsequent budget loss',()=>{
  const trial=crewDrill(),{state:s,review,inputs}=trial
  assert.equal(s.time,183)
  assert.equal(review[92].crew,undefined)
  assert.deepEqual(review[183].crew,{active:0,left:57,rooms:[102,0,0],progress:[3,0,0]})
  assert.match(supportReadout(s).title,/Workshop · Water hold/)
  assign(trial,'support',2)
  advance(trial,198)
  assert.doesNotMatch(crewRows(review[198].crew),/short/)
  advance(trial,199)
  assert.deepEqual(crewChanges(review),[93,180,183,184,199])
  assert.match(crewRows(review[199].crew),/Closed · 1s short/)
  assert.match(damageSheet(s,false,'support'),/Closed · 1s short/)
  advance(trial,213)
  assert.doesNotMatch(crewRows(review[213].crew),/Closed/)
  assert.match(crewRows(review[213].crew),/15s short/)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).review,review)
  assert.equal(review[183].crew.active,0)
  assert.equal(review[199].crew.progress[2],16)
})

test('Time retained after Quarters buys a kit while Stores drains the boat',()=>{
  for(const job of [1,2]){
    const trial=crewDrill(),{state:s,inputs}=trial
    assign(trial,'support',job)
    assign(trial,'pump')
    advance(trial,198)
    if(job===1){
      assert.equal(s.battle.support.left,42)
      assign(trial,'support',0)
    }
    advance(trial,240)
    assert.equal(s.repairs,job===1?3:2)
    assert.equal(s.battle.own.water,job===1?57:0)
    assert.equal(s.battle.support.left,job===1?0:27)
    assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
  }
})

test('Retain partial progress across a switch and mark only recorded changes',()=>{
  const trial=decodeBattle('[2,0,260,[[0,"ocean",0],[255,"support",0]],1922143556]')
  assign(trial,'support',1)
  advance(trial,275)
  assert.deepEqual(crewChanges(trial.review),[255,256,261,275])
  const c=trial.review.at(-1).crew
  assert.deepEqual(c.progress,[5,15,0])
  assert.match(crewRows(c),/Saved/)
  assert.match(crewRows(c),/Done/)
  trial.state.battle.own.rooms[0]=199
  trial.state.battle.support.progress[0]=45
  assert.equal(c.rooms[0],0)
  assert.equal(c.progress[0],5)
})

test('The first dry tick below half full reopens the assigned room',()=>{
  const trial=decodeBattle('[2,0,359,[[0,"ocean",0],[352,"support",0],[359,"pump",null]],4097739365]')
  advance(trial,362)
  assert.deepEqual(crewChanges(trial.review),[255,353,355,362])
  assert.match(crewRows(trial.review[361].crew),/Held/)
  assert.match(crewRows(trial.review[362].crew),/Working/)
  const rows=crewRows({...trial.review[362].crew,rooms:[99,1,0]})
  assert.match(rows,/Drive 49%/)
  assert.match(rows,/Helm &lt;1%/)
})

test('Watch distinguishes orders saved on the current second from sampled crew work',()=>{
  const trial=crewDrill()
  const latest=trial.review.at(-1)
  const normal=crewCaption(latest,trial.state)
  assign(trial,'support',2)
  const {state,review}=decodeBattle(encodeBattle(trial.state,trial.inputs))
  assert.equal(crewCaption(review.at(-1),state),'Order · Stores next second')
  assert.equal(crewCaption(review.at(-2),state),normal)
  order(state,'support',-1)
  assert.equal(crewCaption(review.at(-1),state),'Order · Pause support next second')
  advance({state,review},184)
  assert.equal(crewCaption(review.at(-1),state),normal)
})
