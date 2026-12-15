import test from 'node:test'
import assert from 'node:assert/strict'
import {planFor,startEncounter} from './planner.js'
import {forecast,step} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {occupied} from './traffic.js'

test('departure forecast and saved orders match both passages and each crew',()=>{
  for(const [key,size,chart] of [['offshore',true,false],['ocean','ocean',true],['crossing','crossing','crossing']]){
    for(const outer of [false,true])for(const helm of [undefined,'manual','auto'])for(const watch of [0,1,2]){
      const s=startEncounter(1987,outer,watch,true,size,helm)
      const {opening}=planFor(1987,chart,{outer,helm})
      const guided=helm?helm==='auto':outer
      assert.equal(!!opening.guided,guided)
      assert.equal(opening.speed,guided?16:9)
      assert.equal(opening.entry,forecast(s).arrival)
      assert.deepEqual(opening.points,forecast(s).points)
      const row=[0,key,watch*2+Number(outer)]
      if(helm)row.push(helm)
      for(let i=0;i<5;i++)step(s)
      const replay=decodeBattle(encodeBattle(s,[row]))
      assert.deepEqual(replay.state,s)
      assert.deepEqual(replay.inputs,[row])
    }
  }
})
test('circle arrival can fall within a closure and malformed helm orders fail replay',()=>{
  const plan=planFor(9,true,{helm:'auto'})
  assert.equal(plan.opening.entry,861)
  assert.equal(plan.opening.conflict,'Transit at entry')
  assert.equal(planFor(0,true,{helm:'auto'}).opening.conflict,'Transit during hold')
  assert.equal(planFor(0,true,{helm:'auto',outer:true}).opening.conflict,undefined)
  assert.ok(occupied(plan,plan.opening.entry))
  assert.throws(()=>encodeBattle(startEncounter(9),[[0,'plan',0,'invalid']]),/replay/)
})
