import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {assignWatch,respond} from './combat-watch.js'
import {blocked,convoyAtOuter} from './traffic.js'
import {encodeBattle,decodeBattle} from './single-check.js'

function replay(s,inputs){
  const raw=encodeBattle(s,inputs)
  const restored=decodeBattle(raw)
  assert.deepEqual(restored.inputs,inputs)
  assert.deepEqual(restored.state,s)
  assert.equal(encodeBattle(restored.state,restored.inputs),raw)
  return restored.state
}

test('civilian crossing starts on either route and keeps a distinct journal from Open ocean',()=>{
  for(const outer of [false,true]){
    const s=startEncounter(1987,outer,0,true,'crossing')
    const b=s.battle
    assert.ok(b.civilianCrossing&&b.bluewater)
    assert.equal(b.traffic.diverted,outer)
    const inputs=[[0,'crossing',Number(outer)]]
    replay(s,inputs)
    for(let i=0;i<333;i++)step(s)
    replay(s,inputs)
    const classic=startEncounter(1987,outer,0,true,'ocean')
    assert.ok(!classic.battle.civilianCrossing)
    assert.equal(convoyAtOuter(classic),undefined)
    assert.throws(()=>encodeBattle(s,[[0,'ocean',Number(outer)]]))
  }
})

function departure(){
  const s=startEncounter(1987,true,0,true,'crossing')
  assert.ok(assignWatch(s,'patch'))
  return s
}
function tick(s){
  step(s)
  respond(s)
}

test('1987 live crossing closes Outer at physical entry and survives a mid-closure reload',()=>{
  const s=departure(),gate=s.goal
  let restored,entry
  while(!s.result){
    tick(s)
    if(restored)tick(restored)
    const inside=s.battle.convoy.members.find(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
    assert.equal(convoyAtOuter(s)?.id,inside?.id)
    assert.equal(!!blocked(s),!!inside)
    if(inside&&!entry){
      assert.equal(inside.name,'Bergen')
      entry=s.time
      restored=replay(s,[[0,'crossing',1],[0,'watch','patch']])
    }
    if(restored){
      assert.equal(!!blocked(restored),!!inside)
      if(!inside){
        assert.deepEqual(restored,s)
        break
      }
    }
  }
  assert.ok(entry&&s.time>entry)
  assert.equal(s.result,null)
  assert.equal(convoyAtOuter(s),undefined)
})

test('Outer hold resets on live civilian entry and requires an entire fresh hold after reopening',()=>{
  // Find the first occupied tick independently of a fixed arrival timestamp.
  const probe=departure()
  while(!probe.result&&!convoyAtOuter(probe))tick(probe)
  assert.ok(convoyAtOuter(probe))
  const s=departure(),b=s.battle
  while(!s.result&&s.time<probe.time-2)tick(s)
  assert.equal(s.time,probe.time-2)
  // Isolate the hold rule. Only the player is staged at the exit.
  b.secured=1
  s.x=s.goal.x;s.y=s.goal.y
  s.speed=s.targetSpeed=0
  tick(s)
  assert.equal(b.plan.seconds,1)
  tick(s)
  assert.ok(blocked(s))
  while(!s.result&&blocked(s)){
    assert.equal(b.plan.seconds,0)
    tick(s)
  }
  assert.equal(b.plan.seconds,1)
  const opened=s.time
  while(!s.result)tick(s)
  assert.equal(s.result,'win')
  assert.equal(s.time,opened+s.goal.hold-1)
})

test('413 · Fjord yields before entering the scheduled crossing',()=>{
  const s=startEncounter(413,true,0,true,'crossing')
  const lead=s.battle.convoy.members[0]
  const transit=s.contacts.find(v=>v.role==='Traffic')
  let yielded=false
  while(!s.result&&s.time<420){
    step(s)
    if(lead.job==='Yielding')yielded=true
    assert.ok(Math.hypot(lead.x-transit.x,lead.y-transit.y)>165)
  }
  assert.ok(yielded)
  assert.ok(transit.x>lead.x)
})
