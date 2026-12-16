import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle,record} from './single-check.js'

const pose=s=>[s.heading,s.turnRate,s.x,s.y,s.speed,s.depth]

for(const mode of ['ocean199-0','ocean204-2','ocean207-2','ocean207-0']){
  test(mode+' · a mid-turn reversal survives reload and follows the forecast across north',()=>{
    const live=startEncounter(7,false,0,true,mode,'manual')
    live.battle.wake.automatic=true
    const inputs=[[0,mode,0,'manual']]
    assert.equal(live.turnRate,0)

    function steer(heading){
      order(live,'heading',heading)
      record(inputs,live,'heading',heading)
    }
    function tick(s){
      step(s)
      assert.ok(!s.result)
      respond(s)
    }
    function reload(){
      const saved=decodeBattle(encodeBattle(live,inputs))
      assert.deepEqual(saved.inputs,inputs)
      assert.deepEqual(saved.state,live)
      return saved.state
    }

    steer(130)
    for(let i=0;i<12;i++)tick(live)
    const rate=live.turnRate
    assert.ok(rate>0&&live.heading<130)
    const resumed=reload()

    // A dial drag produces only its final order in the input journal.
    steer(20)
    steer(345)
    assert.equal(live.turnRate,rate)
    order(resumed,'heading',345)
    assert.deepEqual(resumed,live)
    const restored=reload()
    const before=structuredClone(restored),track=[]
    forecast(restored,false,undefined,undefined,undefined,(t,boat)=>{track[t]=pose(boat)},90)
    assert.deepEqual(restored,before)

    let reversed=false,crossed=false
    for(let t=1;t<=90;t++){
      const previous=live.heading
      for(const state of [live,resumed,restored])tick(state)
      assert.deepEqual(pose(live),track[t],'forecast second '+t)
      assert.deepEqual(pose(resumed),pose(live))
      assert.deepEqual(pose(restored),pose(live))
      if(t===1)assert.ok(live.turnRate>0&&live.turnRate<rate,'turn should slow before reversing')
      if(live.turnRate<0)reversed=true
      if(previous<5&&live.heading>355)crossed=true
    }
    assert.ok(reversed&&crossed)
    assert.equal(live.heading,345)
    assert.equal(live.turnRate,0)
    assert.deepEqual(restored,live)
    assert.deepEqual(resumed,live)
  })
}
