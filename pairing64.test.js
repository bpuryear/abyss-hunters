import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {full} from './integrity.js'

const helm=1,stores=2,pause=-1

// Seed 1987, introductory encounter. All times are elapsed seconds before
// the next tick. No staged damage, room levels or support progress.
function atDecision(){
  const s=startEncounter(1987,false,0,false)
  for(let t=0;t<246;t++){
    if(t===159||t===241)assert.ok(order(s,'pump'))
    if(t===218)assert.ok(order(s,'support',stores))
    step(s)
  }
  assert.equal(s.time,246)
  assert.ok(order(s,'support',pause))
  assert.equal(s.battle.support.progress[stores],28)
  assert.equal(s.battle.own.water,120)
  return s
}

const plans=[
  {label:'Both idle',assignment:pause,lost:48},
  {label:'Helm alone',assignment:pause,action:helm,lost:60},
  {label:'Stores alone',assignment:stores,level:'98%',water:590},
  {label:'Helm and Stores',assignment:stores,action:helm,level:'48%',water:290}
]

test('04:06 · comparing crew combinations in either order leaves the encounter untouched',()=>{
  const s=atDecision()
  const before=structuredClone(s)
  const compare=({action,assignment})=>{
    const preview=waterPreview(s,action,assignment)
    assert.deepEqual(s,before)
    return preview
  }
  const first=plans.map(compare)
  assert.deepEqual([...plans].reverse().map(compare).reverse(),first)
  assert.deepEqual(waterPreview(s),first[0])
  assert.deepEqual(s,before)
})

for(const {label,action,assignment,lost,level,water} of plans){
  test('04:06 · '+label+' preview matches committed orders through loss or 05:06',()=>{
    const s=atDecision()
    const preview=waterPreview(s,action,assignment)
    assert.equal(preview.lost,lost)
    assert.equal(preview.level,level)
    assert.ok(order(s,'support',assignment))
    if(action===helm){
      order(s,'priority',helm)
      order(s,'repair')
      assert.equal(s.repairing,60)
    }
    assert.equal(s.repairs,action===helm?1:2)
    for(let i=0;i<60&&!s.result;i++)step(s)
    assert.equal(s.time,246+(lost??60))
    if(lost){
      assert.equal(s.result,'loss')
      assert.equal(s.battle.own.water,full)
      return
    }
    assert.equal(s.result,null)
    assert.equal(s.battle.own.water,water)
    assert.deepEqual(s.battle.own,preview.own)
    assert.deepEqual(s.battle.support,preview.support)
    assert.equal(s.battle.support.left,30)
    assert.equal(preview.trend,'rising')
  })
}

import {damageSheet,withSupport} from './damage-sheet.js'
test('paused paired forecasts distinguish the old plan and the two new outcomes',()=>{
  const s=atDecision(),before=structuredClone(s)
  const html=damageSheet(s,false,'main',stores)
  assert.match(html,/Flooded at \+00:48/)
  assert.match(html,/Assign Stores only.*98% rising .*2 kits/)
  assert.match(html,/data-detail="1".*48% rising .*1 kit/)
  assert.doesNotMatch(damageSheet(s,true,'main',stores),/pairSupport|Assign Stores only/)
  assert.equal(withSupport(s,99),s)
  assert.deepEqual(s,before)
})
test('Workshop produces a kit in addition to main orders and pumping can waste drain work',()=>{
  const s=startEncounter(1987,false,0,false)
  for(let t=0;t<75;t++)step(s)
  const before=structuredClone(s)
  assert.equal(waterPreview(s,'patch',0).kits,2)
  assert.equal(waterPreview(s,'pump',0).kits,3)
  assert.match(damageSheet(s,false,'main',0),/No time for Stores/)
  assert.match(damageSheet(s,false,'main',2),/Start pumps.*No water to drain/)
  assert.deepEqual(s,before)
  order(s,'support',1)
  assert.match(damageSheet(s,false,'support'),/If assignment paused · 10% rising/)
})

test('kit delivery time and final stores survive commitment and advance with real work',()=>{
  const s=startEncounter(1987,false,0,false)
  while(s.time<75)step(s)
  assert.equal(waterPreview(s,'patch',0).kitAt,120)
  assert.ok(order(s,'support',0))
  assert.ok(order(s,'patch'))
  for(let i=0;i<45;i++){
    assert.equal(s.repairs,1)
    const forecast=waterPreview(s)
    assert.equal(forecast.kitAt,120)
    assert.equal(forecast.kits,2)
    assert.match(damageSheet(s),/Current orders.*2 kits · Kit ready 02:00/)
    step(s)
  }
  assert.equal(s.repairs,2)
  assert.equal(waterPreview(s).kitAt,undefined)
  assert.doesNotMatch(damageSheet(s),/Kit ready 02:00/)
})

test('a missed deadline never advertises a Workshop delivery',()=>{
  const s=startEncounter(1987,false,0,false)
  while(s.time<75)step(s)
  s.deadline=s.time+44
  assert.equal(waterPreview(s,'patch',0).kitAt,undefined)
  assert.doesNotMatch(damageSheet(s,false,'main',0),/Kit ready/)
  s.deadline++
  assert.equal(waterPreview(s,'patch',0).kitAt,s.deadline)
})

test('time comparisons distinguish a suspended job and a closed follow-up',()=>{
  const s=startEncounter(1987,false,0,false)
  while(s.time<75)step(s)
  order(s,'support',0)
  s.battle.own.rooms=[100,0,0]
  s.battle.own.water=100
  assert.match(damageSheet(s),/Suspended · waiting for room to reopen/)
  assert.match(damageSheet(s,false,'main',1),/Workshop if reopened or Stores/)
})

test('Quarters first can still fund a kit but delays delivery by fifteen seconds',()=>{
  const s=startEncounter(1987,false,0,false)
  while(s.time<75)step(s)
  assert.match(damageSheet(s,false,'main',1),/Next · Workshop or Stores/)
  assert.ok(order(s,'support',1))
  assert.ok(order(s,'patch'))
  while(s.time<90)step(s)
  assert.equal(s.battle.support.left,45)
  assert.equal(waterPreview(s,undefined,0).kitAt,135)
  assert.ok(order(s,'support',0))
  let peak=0
  while(s.time<135){
    assert.equal(s.repairs,1)
    step(s)
    peak=Math.max(peak,s.battle.own.water)
  }
  assert.equal(s.repairs,2)
  assert.equal(s.battle.support.left,0)
  assert.equal(Math.floor(peak/full*100),2)
  assert.equal(s.battle.own.water,0)
})
