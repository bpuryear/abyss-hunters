import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {encodeBattle,decodeBattle,record,retryAt} from './single-check.js'

const bergen=s=>s.battle.convoy.members.find(v=>v.id==='G2')
function tick(s){step(s);respond(s)}

for(const [mode,version] of [['berth',9],['queue',10]]){
  test(mode+' · reload and retry preserve Bergen progress, reports and handover',()=>{
    const s=startEncounter(3,true,0,true,mode,'auto')
    const log=[[0,mode,1,'auto']]
    const line=bergen(s).y+500
    const snapshots=[]
    const checkpoint=()=>{
      const raw=encodeBattle(s,log)
      assert.equal(JSON.parse(raw)[0],version)
      const restored=decodeBattle(raw)
      assert.deepEqual(restored.state,s)
      assert.deepEqual(restored.review.at(-1),reviewFrame(s))
      snapshots.push(restored)
    }
    checkpoint()
    let crossed=false
    while(s.time<180){
      assert.ok(!s.result)
      const prev=structuredClone(s)
      tick(s)
      if(!crossed&&bergen(s).y>=line){
        crossed=true
        assert.equal(s.battle.duty.arrived,s.time)
        assert.equal(prev.battle.duty.arrived,undefined)
        const before=decodeBattle(encodeBattle(prev,log))
        snapshots.push(before)
        const next=structuredClone(before.state)
        tick(next)
        assert.deepEqual(next,s)
        checkpoint()
      }else if([59,60,179,180].includes(s.time))checkpoint()
      if(s.time===60&&mode==='berth'){
        order(s,'speed',0)
        record(log,s,'speed',0)
      }
    }
    assert.equal(crossed,mode==='berth')
    assert.equal(s.battle.secured,180)
    if(mode==='berth'){
      order(s,'speed',16)
      record(log,s,'speed',16)
    }
    while(!s.result)tick(s)
    for(const saved of snapshots){
      const retry=retryAt(s,log,saved.review.at(-1))
      assert.ok(retry,'retry failed at '+saved.state.time)
      assert.deepEqual(retry.state,saved.state)
      assert.deepEqual(retry.inputs,saved.inputs)
      assert.deepEqual(retry.review,saved.review)
    }
  })
}

test('missed Bergen handover can retry at 01:00 and complete a new branch',()=>{
  const s=startEncounter(3,true,0,true,'berth','auto')
  const inputs=[[0,'berth',1,'auto']]
  while(s.time<60)tick(s)
  const dispatch=reviewFrame(s)
  while(!s.result)tick(s)
  assert.equal(s.time,180)
  assert.equal(s.result,'loss')
  const retry=retryAt(s,inputs,dispatch)
  order(retry.state,'speed',0)
  record(retry.inputs,retry.state,'speed',0)
  while(retry.state.time<180&&!retry.state.result)tick(retry.state)
  assert.equal(retry.state.battle.secured,180)
  const restored=decodeBattle(encodeBattle(retry.state,retry.inputs))
  assert.deepEqual(restored.state,retry.state)
  assert.equal(s.result,'loss')
})

for(const seed of [0,159]){
  test('Bergen delay '+seed+' · retry preserves the extended watch and its resolution',()=>{
    const s=startEncounter(seed,true,0,true,'berth','auto')
    const inputs=[[0,'berth',1,'auto']]
    const frames=[]
    let arrival
    const line=s.battle.duty.line
    while(s.time<240&&!s.result){
      if(s.time===60){
        order(s,'speed',0)
        record(inputs,s,'speed',0)
      }
      const prev=structuredClone(s)
      tick(s)
      if(!arrival&&bergen(s).y>=line){
        arrival=s.time
        frames.push(prev,structuredClone(s))
      }
      if([179,180,181,239,240].includes(s.time))frames.push(structuredClone(s))
      if(s.time===180)assert.ok(!s.battle.secured)
    }
    assert.equal(arrival,seed===0?230:undefined)
    assert.equal(s.battle.secured,arrival??240)
    order(s,'speed',16)
    record(inputs,s,'speed',16)
    while(!s.result)tick(s)
    const log=inputs.slice(0,-1)
    for(const snapshot of frames){
      const restored=decodeBattle(encodeBattle(snapshot,log))
      assert.deepEqual(restored.state,snapshot)
      const retry=retryAt(s,inputs,reviewFrame(snapshot))
      assert.deepEqual(retry.state,snapshot)
      if(snapshot.time<240){
        tick(retry.state)
        const next=frames.find(frame=>frame.time===snapshot.time+1)
        if(next)assert.deepEqual(retry.state,next)
      }
    }
  })
}
