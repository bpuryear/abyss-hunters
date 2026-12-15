import test from 'node:test'
import assert from 'node:assert/strict'
import {newConvoy,moveConvoy} from './convoy.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const initial={time:0,job:'Under way'}
const blocker=v=>({x:v.x,y:v.y+50})

test('1987 Open ocean only records changes already observed, including on checkpoint replay',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  const inputs=[[0,'ocean',0]]
  const expected={G1:[initial],G2:[initial],G3:[initial]}
  let resumed
  for(let time=0;time<=333;time++){
    if(time){
      step(s)
      if(resumed)step(resumed)
    }
    if(time===132){
      expected.G2.push({time,job:'Engine trouble'})
      expected.G3.push({time,job:'Matching pace'})
    }
    if(time===199)expected.G1.push({time,job:'Waiting'})
    if(time===333){
      expected.G2.push({time,job:'Regrouping'})
      expected.G3.push({time,job:'Regrouping'})
    }
    assert.deepEqual(s.battle.convoy.history,expected)
    if(resumed)assert.deepEqual(resumed.battle.convoy.history,expected)
    if(time===132||time===333){
      const raw=encodeBattle(s,inputs)
      const replay=decodeBattle(raw)
      resumed=replay.state
      assert.deepEqual(resumed.battle.convoy.history,expected)
      assert.equal(encodeBattle(resumed,replay.inputs),raw)
    }
  }
})

test('a traffic hold masks a scheduled job until the first unblocked tick',()=>{
  const group=newConvoy(1987),bergen=group.members[1]
  for(let t=1;t<=group.delay+2;t++){
    moveConvoy(group,t,t>=group.delay-1?[blocker(bergen)]:[])
  }
  const visible=[initial,{time:group.delay-1,job:'Yielding'}]
  assert.deepEqual(group.history.G2,visible)
  moveConvoy(group,group.delay+3)
  assert.deepEqual(group.history.G2,[...visible,{time:group.delay+3,job:'Engine trouble'}])
})

test('only the last eight changes survive repeated traffic holds, independently per member',()=>{
  const group=newConvoy(1987),lead=group.members[0]
  const events=[initial]
  for(let time=1;time<=20;time++){
    moveConvoy(group,time,time%2?[blocker(lead)]:[])
    events.push({time,job:time%2?'Yielding':'Under way'})
    assert.deepEqual(group.history.G1,events.slice(-8))
    assert.deepEqual(group.history.G2,[initial])
    assert.deepEqual(group.history.G3,[initial])
  }
})

test('retained activity snapshots never gain later events',()=>{
  const group=newConvoy(1987)
  const earlier=group.history
  for(let t=1;t<=group.delay;t++)moveConvoy(group,t)
  assert.deepEqual(earlier.G2,[initial])
  assert.equal(group.history.G2.at(-1).job,'Engine trouble')
  assert.equal(group.history.G3.at(-1).job,'Matching pace')
})
