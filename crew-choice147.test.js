import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'

test('Kelda 1278452648 · remaining crew time changes survival only if used',()=>{
  const s=startEncounter(1278452648,false,2,true,'kelda147','auto')
  while(!s.result&&s.time<410)step(s)
  assert.equal(s.battle.cargo.state,'Diverted')
  assert.equal(s.battle.support.left,30)
  const inputs=[[0,'kelda147',4,'auto']]
  for(const choice of ['fileDiversion','withdraw','stores']){
    const b=structuredClone(s)
    const key=choice==='fileDiversion'?choice:'withdraw'
    assert.ok(order(b,key))
    const journal=[...inputs,[410,key,null]]
    if(choice==='stores'){
      assert.ok(order(b,'support',2))
      journal.push([410,'support',2])
    }
    const copy=decodeBattle(encodeBattle(b,journal)).state
    while(!copy.result&&copy.time<copy.deadline)step(copy)
    assert.equal(copy.result,'loss')
    assert.equal(copy.time,choice==='stores'?762:735)
    assert.equal(!!copy.battle.returned,choice==='stores')
    assert.equal(copy.hull>0,choice==='stores')
  }
})
