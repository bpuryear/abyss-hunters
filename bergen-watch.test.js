import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle,encodeBattle,crewDrill} from './single-check.js'
import {step} from './sim.js'
import {reviewFrame} from './review.js'
import {watchEntries} from './watch-history.js'

const report='Traffic · Bergen near West exit'
test('08:41 Bergen approach survives normal play and the existing journal without changing the sidebar',()=>{
  const {state,inputs,review}=decodeBattle('[95,28,490,[[0,"ocean199-2",0,"manual"]],1576797068]')
  while(state.time<532){
    step(state)
    review.push(reviewFrame(state))
  }
  const raw=encodeBattle(state,inputs)
  assert.equal(raw,'[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]')
  const restored=decodeBattle(raw)
  for(const frames of [review,restored.review]){
    assert.deepEqual(frames.slice(520,523).map(f=>f.bergenNear),[false,true,true])
    for(const last of [520,521,522,532]){
      const {lines,times}=watchEntries(state,last,frames)
      assert.deepEqual(times.filter((_,i)=>lines[i]===report),last<521?[]:[521])
    }
  }
  assert.deepEqual(watchEntries(state,532),{lines:state.log,times:state.logTimes})
  assert.deepEqual(state,restored.state)
})

test('only consecutive approaches count, even on older patrols and with simultaneous reports',()=>{
  const state={battle:{traffic:{alternate:{name:'North road'}}},log:['Other report'],logTimes:[3]}
  const frames=[true,true,false,true,true,false,true,false,true].map((bergenNear,time)=>({time,bergenNear}))
  frames[3].patchExpiry='Window closed'
  frames[8].time=9
  const line='Traffic · Bergen near North road'
  assert.deepEqual(watchEntries(state,9,frames),{
    lines:[line,'Other report','Window closed',line],times:[6,3,3,3]
  })
  delete frames[2]
  assert.deepEqual(watchEntries(state,9,frames).times,[6,3,3])
})

test('patrols without a civilian crossing have no Bergen approach samples',()=>{
  const {state,review}=crewDrill()
  assert.ok(review.every(frame=>!('bergenNear' in frame)))
  assert.ok(!watchEntries(state,state.time,review).lines.includes(report))
})
