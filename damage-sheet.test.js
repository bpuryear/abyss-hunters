import {floodRisk} from './support.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,step,order} from './sim.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {waterPreview,damageSheet} from './damage-sheet.js'

function twice(){
  const s=prepareCrossing(sortie(newTheatre(1987,2),0))
  for(let i=0;i<159;i++)step(s)
  return s
}
test('current and forecast boat water agree at exact percentages and below 1%',()=>{
  const s=twice(),m=s.battle.own
  order(s,'pump') // Two marks balance the pumps.
  for(const [water,level] of [[174,'29%'],[342,'57%'],[348,'58%'],[1,'<1%']]){
    m.water=water
    m.rooms=[0,Math.floor(water/2),Math.ceil(water/2)]
    const preview=waterPreview(s)
    assert.equal(preview.level,level)
    assert.equal(preview.trend,'holding')
    const html=level.replace('<','&lt;')
    for(const deck of ['main','support']){
      const sheet=damageSheet(s,false,deck)
      assert.ok(sheet.includes('Boat water '+html+' · holding'))
      assert.ok(sheet.includes(html+' holding · Helm + Trim leaking'))
      assert.doesNotMatch(sheet,/<1%/)
    }
  }
})

test('an open leak held at zero by pumps is distinct from a dry hull',()=>{
  const s=prepareCrossing(sortie(newTheatre(1987,2),0))
  assert.match(damageSheet(s),/Boat water 0% · dry/)
  for(let i=0;i<75;i++)step(s)
  order(s,'pump')
  assert.match(damageSheet(s),/Boat water 0% · holding/)
  assert.match(damageSheet(s),/0% holding · Helm leaking/)
  assert.match(damageSheet(s,false,'support'),/50% in the paired main section. Only overflow shows here/)
})

for(const choice of [undefined,'pump','patch',1,2]){
  test('damage control matches the next minute for '+(choice??'no change'),()=>{
    const s=twice(),original=structuredClone(s)
    const result=waterPreview(s,choice)
    assert.match(damageSheet(s),/44% rising/)
    assert.deepEqual(s,original)
    if(typeof choice==='number'){
      order(s,'priority',choice)
      order(s,'repair')
    }else if(choice)order(s,choice)
    for(let i=0;i<60;i++)step(s)
    assert.deepEqual(s.battle.own,result.own)
    if(choice===2){
      assert.equal(result.own.water,0)
      assert.equal(result.trend,'rising')
      assert.equal(result.own.helm,1)
    }
  })
}
test('active assignments have no competing orders and forecast only remaining work',()=>{
  for(const job of ['patch','repair']){
    const s=twice()
    order(s,job)
    for(let i=0;i<18;i++)step(s)
    assert.doesNotMatch(damageSheet(s),/data-detail=/)
    const prediction=waterPreview(s)
    s.battle.enemyAt=500
    for(let i=0;i<60;i++)step(s)
    assert.deepEqual(s.battle.own,prediction.own)
  }
})
test('damage forecast stops at the deadline and respects flooding on the final repair tick',()=>{
  const s=twice()
  s.battle.own.water=540
  assert.equal(waterPreview(s,1).lost,60)
  s.deadline=s.time+59
  assert.equal(waterPreview(s,1).own.water,599)
})
test('patch completion identifies the remaining impairment',()=>{
  const s=twice()
  order(s,'patch')
  for(let i=0;i<30;i++)step(s)
  assert.match(s.battle.patch.result,/Breach sealed.*slow turns/)
  assert.doesNotMatch(s.battle.patch.result,/depth locked/)
  assert.equal(s.repairs,1)
})

for(const assignment of [0,1,2]){
  test('support projection tracks actual room water, work and interruptions '+assignment,()=>{
    const s=twice(),original=structuredClone(s)
    const forecast=waterPreview(s,undefined,assignment)
    assert.match(damageSheet(s,false,'support'),/Suspends in 11s/)
    assert.deepEqual(s,original)
    order(s,'support',assignment)
    for(let i=1;i<=60;i++){
      step(s)
      if(i===forecast.stall)assert.match(s.log[0],/suspended by flooding/)
    }
    assert.deepEqual(s.battle.own,forecast.own)
    assert.deepEqual(s.battle.support,forecast.support)
    assert.equal(forecast.stall,assignment===1?11:undefined)
  })
}

test('Stores finishing during Helm repair prevents flooding on the final tick',()=>{
  const s=twice()
  order(s,'pump')
  for(let t=159;t<218;t++)step(s)
  assert.ok(order(s,'support',2))
  for(let t=218;t<241;t++)step(s)
  order(s,'pump')
  for(let t=241;t<246;t++)step(s)
  assert.equal(s.time,246)
  assert.equal(s.battle.support.progress[2],28)

  const paused=structuredClone(s)
  assert.ok(order(paused,'support',-1))
  assert.equal(floodRisk(s),false)
  assert.equal(floodRisk(paused),true)
  assert.equal(waterPreview(paused,1).lost,60)
  const prediction=waterPreview(s,1)
  assert.equal(prediction.lost,undefined)
  for(const branch of [s,paused]){
    order(branch,'priority',1)
    order(branch,'repair')
    for(let i=0;i<60;i++)step(branch)
    assert.equal(branch.time,306)
  }
  assert.equal(paused.result,'loss')
  assert.equal(s.result,null)
  assert.equal(s.battle.own.water,290)
  assert.deepEqual(s.battle.own,prediction.own)
  assert.deepEqual(s.battle.support,prediction.support)
})

test('dual crew assignments remain distinct and flooding holds support until drained',()=>{
  const s=twice(),b=s.battle
  b.own.rooms=[0,98,0];b.own.water=98
  assert.ok(order(s,'support',1))
  order(s,'priority',1)
  order(s,'repair')
  assert.match(damageSheet(s),/Main · Helm repair · 60s<br>Support · Quarters · 15s/)
  assert.match(damageSheet(s),/Repair · Helm · 60s/)
  assert.match(damageSheet(s,false,'support'),/Support · Quarters · 15s/)
  b.own.rooms[1]=100;b.own.water=100
  const html=damageSheet(s,false,'support')
  assert.match(html,/Suspended · Quarters · 15s/)
  assert.match(html,/Helm must drain below 50%/)
  assert.doesNotMatch(html,/Resume to continue/)
  order(s,'support',-1)
  assert.doesNotMatch(damageSheet(s,false,'support'),/class="crewTag/)
})
