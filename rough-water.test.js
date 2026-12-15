import test from 'node:test'
import assert from 'node:assert/strict'
import {roughWater,frontNorth,inner,outer} from './rough-water.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {civilianReport} from './civilian-report.js'

const start=(seed,mode='crossing')=>startEncounter(seed,true,0,true,mode)
const inputs=[[0,'crossing',1]]
test('front follows chart north and has smooth symmetric shoulders',()=>{
  const group={front:6800}
  assert.equal(frontNorth(group,60),6320)
  assert.equal(roughWater(undefined,60,6320),0)
  for(const sign of [-1,1]){
    for(const [d,r] of [[0,1],[inner,1],[(inner+outer)/2,.5],[outer,0],[outer+10,0]]){
      assert.equal(roughWater(group,60,6320+sign*d),r)
    }
  }
})

test('92 · the weather moves from Fjord to Bergen to Puffin and survives mid-band reload',()=>{
  const s=start(92),g=s.battle.convoy
  assert.equal(g.service,0)
  for(let i=0;i<60;i++)step(s)
  assert.deepEqual(g.members.map(v=>v.job),['Heavy seas','Under way','Under way'])
  assert.equal(civilianReport(s,'G1').speed,'4.7 kn')
  const raw=encodeBattle(s,inputs)
  assert.equal(JSON.parse(raw)[0],5)
  const restored=decodeBattle(raw).state
  assert.deepEqual(restored,s)
  for(let t=61;t<=240;t++){
    step(s)
    step(restored)
    if(t===120)assert.equal(g.members[1].job,'Heavy seas')
    if(t===180)assert.equal(g.members[2].job,'Heavy seas')
  }
  assert.deepEqual(restored,s)
  assert.deepEqual(g.members.map(v=>v.job),['Under way','Under way','Under way'])
})

test('Gale v4 and classic journals keep their original sea, and other weather stays unchanged',()=>{
  for(const [seed,mode,version] of [[92,'crossing75',3],[92,'crossing80',4],[145,'crossing',4],[197,'crossing',4]]){
    const s=start(seed,mode)
    for(let i=0;i<60;i++)step(s)
    assert.equal(s.battle.convoy.front,undefined)
    assert.equal(s.battle.convoy.members[0].speed,9)
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],version)
    assert.deepEqual(decodeBattle(raw).state,s)
  }
})
