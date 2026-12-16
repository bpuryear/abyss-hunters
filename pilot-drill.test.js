import test from 'node:test'
import assert from 'node:assert/strict'
import {pilotDrill,pilotWatchSeed,retryAt,encodeBattle,decodeBattle} from './single-check.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {projectHold,passageWindows} from './passage-window.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'

test('pilot exercises limit replay to the paired watches and use the same orders',()=>{
  for(const seed of [undefined,'512345145',0,512345115])assert.equal(pilotDrill(seed),null)
  const a=pilotDrill(512345145),b=pilotDrill(512345241)
  assert.deepEqual(a.inputs,b.inputs)
  assert.deepEqual(a.state.battle.transfer,b.state.battle.transfer)
  assert.ok(a.inputs.every(([t])=>t<643))
})
for(const [seed,stay,turn] of [[512345145,1304,null],[512345241,null,1317]]){
  test('watch '+seed+' recognizes only the exact opening on resume and log retry',()=>{
    const {state,inputs,review}=pilotDrill(seed)
    const identify=slot=>pilotWatchSeed(slot.state,slot.inputs)
    assert.equal(identify(decodeBattle(encodeBattle(state,inputs))),seed)
    for(const at of [642,643]){
      const replay=decodeBattle(encodeBattle(state,[...inputs,[at,'speed',16]]))
      assert.equal(replay.state.battle.transfer.time,643)
      assert.equal(identify(replay),at===643?seed:null)
    }
    assert.ok(order(state,'selectExit'))
    inputs.push([643,'selectExit',null])
    step(state)
    respond(state)
    assert.equal(identify(decodeBattle(encodeBattle(state,inputs))),seed)
    while(!state.result&&state.time<state.deadline){step(state);respond(state)}
    assert.equal(identify(retryAt(state,inputs,review.at(-1))),seed)
    assert.equal(identify(retryAt(state,inputs,review.at(-2))),null)
  })
  test('pilot watch '+seed+' replays to the transfer, forecasts both courses and finishes as shown',()=>{
    const {state,inputs}=pilotDrill(seed)
    assert.equal(state.time,643)
    assert.equal(state.battle.transfer.time,643)
    assert.equal(state.goal.hold,210)
    assert.equal(state.battle.guided,true)
    assert.equal(state.targetSpeed,16)
    const raw=encodeBattle(state,inputs)
    const view=comparePassages(state)
    if(stay)assert.match(passageMarkup(state,view),/Hold ends 21:44 · 16 s spare/)
    assert.match(passageMarkup(state,view),/releases Auto helm/)
    if(turn)assert.match(passageMarkup(state,view),/Hold at least 96 s late/)
    else assert.doesNotMatch(passageMarkup(state,view),/s late/)
    assert.equal(view.current.finish??null,stay)
    assert.equal(view.alternate.finish,undefined)
    const manual=decodeBattle(raw).state
    assert.ok(order(manual,'selectExit'))
    assert.equal(manual.targetHeading,state.targetHeading)
    assert.equal(manual.targetSpeed,state.targetSpeed)
    assert.equal(manual.battle.guided,false)
    while(!manual.result&&manual.time<manual.deadline){step(manual);respond(manual)}
    assert.equal(manual.result,'loss')
    assert.deepEqual(state,decodeBattle(raw).state)
    for(const change of [false,true]){
      const s=decodeBattle(raw).state
      if(change)assert.ok(order(s,'divert'))
      const expected=change?turn:stay
      while(!s.result&&s.time<s.deadline){step(s);respond(s)}
      assert.equal(s.result,expected?'win':'loss')
      assert.equal(s.time,expected??1320)
    }
  })
}

test('a known hold deficit survives an uncertain crossing without assuming a pilot transfer',async()=>{
  const {startEncounter}=await import('./planner.js')
  const s=startEncounter(1234219929,false,0,true,'ocean112','auto')
  order(s,'divert')
  order(s,'speed',16)
  while(s.time<60)step(s)
  const {recalled}=await import('./patrol-duty.js')
  if(!recalled(s))order(s,'speed',0)
  while(s.time<180)step(s)
  order(s,'speed',16)
  while(s.time<241)step(s)
  const plan=comparePassages(s)
  assert.equal(plan.current.schedule.unknown,true)
  assert.equal(plan.current.revised.minLate,55)
  assert.equal(plan.current.finish,undefined)
  assert.equal(plan.alternate.revised.finish,undefined)
  const old=structuredClone(s)
  assert.ok(order(old,'divert'))
  const hold=old.battle.traffic.diverted?old.battle.traffic.main.hold:old.battle.traffic.alternate.hold
  assert.equal(projectHold({...old,goal:{...old.goal,hold}},passageWindows(old)).finish,1267)
  assert.match(passageMarkup(s,plan),/After transfer · 210 s · ≥55 s late/)
})
