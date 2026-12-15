import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}
const journal=mode=>[[0,mode,0,'manual'],[0,'speed',0]]

// Frozen 0.198 checksums at the instant Fjord left the group. Replaying
// these journeys must not introduce the new captain or change the decision.
const prior=[3956467688,1801205937,3411056975,611506357]
for(const [region,checksum] of prior.entries()){
  test('v'+(39+region)+' retains the original departure decision',()=>{
    const raw=JSON.stringify([39+region,5,120,journal('ocean197-'+region),checksum])
    const {state,inputs}=decodeBattle(raw)
    assert.equal(encodeBattle(state,inputs),raw)
    const group=state.battle.convoy
    assert.equal(group.priority,undefined)
    assert.equal(group.waitAt,undefined)
    assert.equal(group.splitAt,120)
    advance(state,665)
    assert.equal(group.arrivedAt,574)
  })

  for(const [seed,priority,tick] of [[5,'company',120],[7,'schedule',119]]){
    test('v'+(43+region)+' restores '+priority+' before and after the decision',()=>{
      const mode='ocean199-'+region
      const live=startEncounter(seed,false,0,true,mode,'manual')
      order(live,'speed',0)
      const group=live.battle.convoy
      assert.equal(group.priority,priority)
      assert.equal(group.berthHold,true)
      const reload=()=>{
        const raw=encodeBattle(live,journal(mode))
        assert.equal(JSON.parse(raw)[0],43+region)
        const restored=decodeBattle(raw)
        assert.deepEqual(restored.state,live)
        assert.equal(encodeBattle(restored.state,restored.inputs),raw)
        return restored.state
      }
      advance(live,tick-1)
      assert.equal(group.waitAt,undefined)
      assert.equal(group.splitAt,undefined)
      const before=reload()
      advance(live,tick)
      advance(before,tick)
      assert.deepEqual(before,live)
      assert.equal(group.waitAt,priority==='company'?tick:undefined)
      assert.equal(group.splitAt,priority==='schedule'?tick:undefined)
      const after=reload()
      for(const s of [live,before,after])advance(s,665)
      assert.deepEqual(before,live)
      assert.deepEqual(after,live)
      assert.equal(group.arrivedAt,priority==='company'?664:559)
    })
  }
}
