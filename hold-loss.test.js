import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {reviewFrame,holdLosses} from './review.js'

for(const suffix of ['','win']){
  test('the route order clears eight seconds at its own timestamp before '+(suffix||'timeout'),()=>{
    const raw=readFileSync(new URL('./docs/evidence/core85/checkpoint85'+suffix+'.txt',import.meta.url),'utf8')
    const {state,review}=decodeBattle(raw)
    while(!state.result){
      step(state)
      review.push(reviewFrame(state))
    }
    assert.equal(state.result,suffix?'win':'loss')
    assert.deepEqual(holdLosses(review),[{index:976,seconds:8,gate:'North passage',route:true,detail:'Route changed to Outer reach'}])
    assert.equal(review[976].hold,8)
    assert.equal(review[977].hold,0)
  })
}

test('returning to the original route before another tick still loses the entire hold',()=>{
  const s=startEncounter(5,false)
  s.time=30
  s.battle.secured=1
  s.x=s.goal.x;s.y=s.goal.y
  s.battle.plan.seconds=1
  const first=reviewFrame(s)
  s.repairing=1
  assert.equal(order(s,'divert'),false)
  assert.equal(s.battle.holdResetAt,undefined)
  s.repairing=0
  assert.ok(order(s,'divert'))
  assert.ok(order(s,'divert'))
  step(s)
  const next=reviewFrame(s)
  assert.equal(next.hold,1)
  assert.deepEqual(holdLosses([first,next]),[{index:0,seconds:1,gate:first.gate,route:true,detail:'Route changed and restored'}])
})

test('Outer reach traffic closes the gate at 15:01, after five seconds held',()=>{
  const s=startEncounter(562,true,0,true,'crossing')
  while(s.time<895)step(s)
  const copy=decodeBattle(encodeBattle(s,[[0,'crossing',1]])).state
  copy.battle.secured=895 // Isolate the return phase.
  const frames=[reviewFrame(copy)]
  while(copy.time<902){step(copy);frames.push(reviewFrame(copy))}
  assert.deepEqual(holdLosses(frames),[{index:6,seconds:5,gate:'Outer reach',route:false,detail:'Bergen in passage'}])
})

test('a moving boat leaves North passage at 04:05 and loses six seconds',()=>{
  const s=startEncounter(5,false)
  order(s,'heading',37)
  order(s,'speed',16)
  step(s)
  s.battle.secured=1 // Isolate the return phase.
  const frames=[reviewFrame(s)]
  while(s.time<246){step(s);frames.push(reviewFrame(s))}
  const [loss]=holdLosses(frames)
  assert.equal(frames[loss.index].time,245)
  assert.equal(loss.seconds,6)
  assert.equal(loss.detail,'1 m outside circle')
  const before=frames[loss.index-1],after=frames[loss.index]
  assert.equal(holdLosses([before,{...after,passage:'Closed',outerTraffic:'Bergen'}])[0].detail,'Passage closed · 1 m outside circle')
  assert.equal(holdLosses([before,{...after,passage:'Closed',trafficClosed:true,outerTraffic:'Bergen'}])[0].detail,'Transit traffic · 1 m outside circle')
})

test('no event for a continuing hold, no invented cause for incomplete samples',()=>{
  const held={hold:4,gate:'Outer reach'}
  assert.deepEqual(holdLosses([held,{...held,hold:5}]),[])
  assert.equal(holdLosses([held,{...held,hold:0}])[0].detail,'Hold reset')
})
