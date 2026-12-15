import test from 'node:test'
import assert from 'node:assert/strict'
import {dispatchDrill,encodeBattle,decodeBattle} from './single-check.js'
import {stationWatch} from './command-watch.js'
import {exerciseResult} from './dispatch-desk.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'

for(const seed of [45,60])test('Gale dispatch '+seed+' · check either side of the station boundary after save and replay',()=>{
  for(const time of [60,90,96,97,120])for(const job of ['repair','stop','keep']){
    const {state,inputs}=dispatchDrill(seed,time,job)
    assert.equal(state.time,time)
    assert.equal(state.targetDepth,38)
    assert.equal(state.repairing,job==='repair'?60:0)
    assert.equal(state.targetSpeed,job==='keep'?16:0)
    const replay=decodeBattle(encodeBattle(state,inputs))
    assert.deepEqual(replay.state,state)
    const estimate=exerciseResult(seed,time,job)
    const projected=stationWatch(state)
    assert.equal(Math.ceil(projected.gap),estimate.gap)
    const reached=job==='keep'||time>=97
    assert.equal(projected.passes,reached===(seed===60))
    const s=replay.state
    while(!s.result&&s.time<180){step(s);respond(s)}
    assert.equal(s.time,180)
    assert.equal(!!s.battle.secured,projected.passes)
    assert.equal(s.hull,job==='repair'?100:87.25)
    assert.equal(s.repairs,job==='repair'?1:2)
    assert.equal(estimate.hull,Math.floor(s.hull))
    assert.equal(estimate.kits,s.repairs)
  }
})

test('dispatch exercise rejects unknown branches and clocks outside the decision window',()=>{
  for(const args of [[45,59,'stop'],[45,121,'keep'],[60,92.5,'keep'],[60,60,'invalid'],[61,90,'repair']])
    assert.equal(dispatchDrill(...args),null)
})
