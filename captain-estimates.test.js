import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {patrolEstimate} from './captain-ui.js'
import {campaignSeeds} from './captain-calendar.js'
import {startCareerPatrol} from './captain-patrol.js'

for(const seed of campaignSeeds)test('Route selection and direct travel match sailing conditions · '+seed,()=>{
  for(const choice of ['free','explore','ferry','replacement',seed===8?'survey':'onward']){
    const s=startCareerPatrol(choice,false,seed)
    const plan=patrolEstimate(choice,seed)
    assert.equal(plan.speed,s.speed)
    assert.equal(plan.east.selected,s.goal.name==='East exit')
    assert.equal(plan.west.selected,s.goal.name==='West exit')
    for(const route of [plan.east,plan.west])assert.ok(route.low>0&&route.low<route.high)
    if(choice==='free')assert.deepEqual(plan,patrolEstimate('explore',seed))
  }
})

test('The departure current determines whether a long East hold overlaps the diversion',()=>{
  assert.deepEqual(patrolEstimate('replacement',10).east,{low:26,high:39,delayed:true,selected:false})
  assert.deepEqual(patrolEstimate('replacement',7).east,{low:24,high:29,delayed:false,selected:false})
  assert.equal(patrolEstimate('replacement',10).west.delayed,false)
})

test('Survey adds a minute at the same site, free patrol skips the stop',()=>{
  const survey=patrolEstimate('survey',8),ferry=patrolEstimate('ferry',8)
  for(const side of ['east','west'])for(const key of ['low','high'])assert.equal(survey[side][key],ferry[side][key]+1)
  assert.equal(survey.west.high,34)
  assert.equal(patrolEstimate('explore',8).west.high,30)
})

for(const [choice,seed,heading,side] of [['survey',8,22,'east'],['replacement',7,338,'west']]){
  test(choice+' via '+side+' at departure speed finishes inside its preview',()=>{
    const forecast=patrolEstimate(choice,seed)[side],s=startCareerPatrol(choice,false,seed,choice==='survey')
    function advance(until){
      while(!s.result&&s.time<until){step(s);respond(s)}
    }
    order(s,'heading',heading)
    advance(575)
    const c=s.battle.career
    if(c.survey){
      order(s,'speed',0)
      advance(644)
      assert.ok(c.survey.at)
    }else assert.ok(c.pickup.at)
    order(s,'guide')
    order(s,'speed',9)
    advance(2700)
    assert.equal(s.result,'win')
    assert.ok(s.time>=forecast.low*60&&s.time<=forecast.high*60,'Return at '+s.time+' s')
  })
}
