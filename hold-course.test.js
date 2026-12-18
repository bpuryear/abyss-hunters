import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {liveForecast} from './live-forecast.js'

function advance(s,time){
  while(s.time<time&&!s.result){step(s);respond(s)}
}
function west(){
  const s=startCareerPatrol('raider')
  order(s,'selectExit')
  order(s,'guide')
  advance(s,1000)
  order(s,'heading',90)
  order(s,'speed',28)
  return s
}

test('West forecast follows the helm, including braking and the final credited second',()=>{
  const s=west()
  for(const t of [1000,1030,1040,1050]){
    advance(s,t)
    const before=structuredClone(s)
    assert.equal(liveForecast(s).leavesIn,1051-t)
    assert.deepEqual(s,before)
    const slower=structuredClone(s)
    order(slower,'speed',0)
    const out=liveForecast(slower).leavesIn
    if(t<=1030){
      assert.equal(out,undefined)
      advance(slower,1153)
      assert.equal(slower.result,'win')
      assert.equal(slower.battle.plan.seconds,210)
    }else{
      assert.equal(out,t===1040?15:1)
      advance(slower,t+out-1)
      assert.ok(slower.battle.plan.seconds>0)
      advance(slower,t+out)
      assert.equal(slower.battle.plan.seconds,0)
    }
  }
  advance(s,1051)
  assert.equal(s.battle.plan.seconds,0)
  assert.equal(liveForecast(s).leavesIn,undefined)
})

test('a crossing on the required tick counts, a later crossing does not',()=>{
  const s=west()
  s.goal.hold=s.battle.plan.seconds+51
  assert.equal(liveForecast(s).leavesIn,51)
  s.goal.hold--
  assert.equal(liveForecast(s).leavesIn,undefined)
})
