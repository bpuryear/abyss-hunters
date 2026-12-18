import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {liveForecast,stopHold} from './live-forecast.js'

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

test('Stop previews the remaining hold with drift and momentum without issuing an order',()=>{
  const s=west()
  for(const [time,expected] of [[1030,'≥57 m inside'],[1040,'Outside in 15 s'],[1050,'Outside in 1 s'],[1051,'']]){
    advance(s,time)
    const before=structuredClone(s)
    assert.equal(stopHold(s),expected)
    assert.equal(stopHold({...s,repairing:10}),'')
    assert.equal(stopHold({...s,deadline:time+1}),'')
    assert.deepEqual(s,before)
  }
})

test('minimum Stop clearance matches each live tick through the West return',()=>{
  const s=west()
  advance(s,1030)
  const preview=stopHold(s)
  order(s,'speed',0)
  let minimum=Infinity
  while(!s.result&&s.time<1153){
    advance(s,s.time+1)
    minimum=Math.min(minimum,s.goal.radius-Math.hypot(s.x-s.goal.x,s.y-s.goal.y))
  }
  assert.equal(s.result,'win')
  assert.equal(preview,'≥'+Math.floor(minimum)+' m inside')
})
