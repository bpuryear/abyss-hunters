import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {encodeBattle,decodeBattle} from './single-check.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}

// Checkpoints from 0.196. The same seed and helm inputs now produce a hold
// only for new departures. Replaying the old journal must not add one.
const checks=[3563032187,544200437,3632187023,663816533]
for(const [region,checksum] of checks.entries()){
  test('region '+region+' retains legacy sailing and new closure across reload',()=>{
    const journal=mode=>[[0,mode,0,'manual'],[0,'speed',0]]
    const legacy=JSON.stringify([35+region,5,120,journal('ocean172-'+region),checksum])
    const old=decodeBattle(legacy)
    assert.equal(encodeBattle(old.state,old.inputs),legacy)
    assert.equal(old.state.battle.convoy.port197,undefined)
    assert.notEqual(old.state.battle.convoy.members[1].job,'Port hold')

    const mode='ocean197-'+region
    const live=startEncounter(5,false,0,true,mode,'manual')
    order(live,'speed',0)
    advance(live,100)
    assert.equal(live.battle.convoy.members[1].job,'Port hold')
    const raw=encodeBattle(live,journal(mode))
    assert.equal(JSON.parse(raw)[0],39+region)
    const restored=decodeBattle(raw)
    assert.deepEqual(restored.state,live)
    assert.equal(encodeBattle(restored.state,restored.inputs),raw)

    for(const t of [180,181,660,665]){
      advance(live,t)
      advance(restored.state,t)
      assert.deepEqual(restored.state,live)
      if(t===180)assert.equal(live.battle.convoy.members[1].job,'Port hold')
      if(t===181)assert.ok(live.battle.convoy.members[1].groundSpeed>0)
    }
    advance(old.state,665)
    assert.equal(old.state.battle.convoy.arrivedAt,574)
    assert.equal(old.state.battle.convoy.splitAt,undefined)
    assert.equal(live.battle.convoy.splitAt,120)
    assert.equal(live.battle.convoy.arrivedAt,574)
    assert.ok(old.state.battle.convoy.members[1].y-live.battle.convoy.members[1].y>500)
    assert.equal(live.battle.convoy.pilotAt,660)
  })
}

test('a new sailing without a closure still retains its departure version',()=>{
  const mode='ocean197-2'
  const s=startEncounter(8,false,0,true,mode,'manual')
  advance(s,120)
  assert.equal(s.battle.convoy.berthHold,false)
  const raw=encodeBattle(s,[[0,mode,0,'manual']])
  assert.equal(JSON.parse(raw)[0],41)
  assert.deepEqual(decodeBattle(raw).state,s)
})
