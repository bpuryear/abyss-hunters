import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {waterColumn} from './pressure.js'
import {depthAhead} from './depth-ahead.js'
import {decodeBattle,encodeBattle} from './single-check.js'

// Saved on 0.171 after 90 s. The two shallow starts already touch bottom.
const prior=[
  [1780307650,87.76781963338834,89.60264668838006],
  [765622088,2137.7130116877297,100],
  [2721080870,120.01898341339177,88.98711793488071],
  [2523576360,1841.1031607005152,100]
]
const journal=mode=>[[0,mode,0,'manual'],[0,'heading',85],[0,'depth',195]]

for(const [region,[checksum,floor,hull]] of prior.entries()){
  test('v'+(31+region)+' preserves the original floor, damage and journal',()=>{
    const raw=JSON.stringify([31+region,1987,90,journal('ocean166-'+region),checksum])
    const {state,inputs}=decodeBattle(raw)
    assert.ok(!state.battle.footprint172)
    assert.equal(waterColumn(state).floor,floor)
    assert.equal(state.hull,hull)
    assert.equal(encodeBattle(state,inputs),raw)
  })

  test('v'+(35+region)+' predicts each second through a turn, dive and reload',()=>{
    const mode='ocean172-'+region
    let s=startEncounter(1987,false,0,true,mode,'manual')
    assert.equal(s.battle.footprint172,true)
    assert.equal(s.battle.relief164,region)
    const inputs=journal(mode)
    for(const [,key,value] of inputs.slice(1))order(s,key,value)
    const before=structuredClone(s)
    const samples=depthAhead(s)
    assert.deepEqual(s,before)
    assert.ok(samples.length>90)
    let trackMetres=0
    for(let t=0;t<=360;t++){
      if(t){
        const {x,y}=s
        step(s)
        trackMetres+=Math.hypot(s.x-x,s.y-y)
        if(s.result){
          assert.equal(s.result,'loss')
          assert.equal(samples.length,t)
          return
        }
        respond(s)
      }
      if(t===90){
        const raw=encodeBattle(s,inputs)
        assert.equal(JSON.parse(raw)[0],35+region)
        const restored=decodeBattle(raw)
        assert.deepEqual(restored.inputs,inputs)
        assert.deepEqual(restored.state,s)
        s=restored.state
      }
      const {floor,clearance,limit}=waterColumn(s)
      assert.deepEqual(samples[t],{t,trackMetres,depth:s.depth,floor,clearance,limit,
        grounded:s.battle.pressure.grounded,coastStop:!!s.battle.coastStop,x:s.x,y:s.y})
    }
    assert.equal(samples.length,361)
  })
}
