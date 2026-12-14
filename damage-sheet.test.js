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
