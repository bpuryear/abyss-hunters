import {test} from 'node:test'
import assert from 'node:assert/strict'
import {isWatch,drawOcean,drawDeparture,featuredOcean} from './ocean-choice.js'
import {planFor,startEncounter} from './planner.js'
import {encodeBattle,decodeBattle} from './single-check.js'

test('weather choices keep the indicated objective',()=>{
  for(const watch of [false,true]){
    const plans=featuredOcean(watch).map(n=>planFor(n,'ocean112'))
    assert.deepEqual(plans.map(p=>p.weather),['Calm','Settled','Gale'])
    assert.ok(plans.every(p=>!!p.watch===watch))
  }
})
test('each assignment samples the full unsigned range and excludes the current start',()=>{
  for(const [watch,size,first,last] of [[true,1431655766,0,4294967295],[false,2863311530,1,4294967294]]){
    assert.equal(drawOcean(watch,null,()=>0),first)
    assert.equal(drawOcean(watch,null,()=>size-1),last)
    const values=[4294967295,0]
    assert.equal(drawOcean(watch,null,()=>values.shift()),first)
    for(const old of [0,1,2,3,15,1987,4294967293,4294967294,4294967295]){
      const count=size-Number(isWatch(old)===watch)
      for(const n of [0,1,2,3,5,1324,count-2,count-1]){
        const next=drawOcean(watch,old,()=>n)
        assert.ok(next>=first&&next<=last)
        assert.equal(isWatch(next),watch)
        assert.notEqual(next,old)
      }
    }
  }
})
test('switching either way preserves replayable route, repair detail and explicit helm',()=>{
  for(const watch of [false,true])for(const outer of [false,true])for(const helm of ['auto','manual']){
    const seed=drawOcean(watch,watch?1987:15,()=>10)
    const s=startEncounter(seed,outer,2,true,'ocean112',helm)
    const input=[[0,'ocean112',4+Number(outer),helm]]
    const replay=decodeBattle(encodeBattle(s,input))
    assert.deepEqual(replay.inputs,input)
    assert.equal(!!replay.state.battle.duty,watch)
    assert.equal(replay.state.battle.guided,helm==='auto')
    assert.equal(!!replay.state.battle.traffic.diverted,outer)
    assert.equal(replay.state.repairs,3)
  }
})

test('fresh watches retain early service schedules or accept one unbiased redraw',()=>{
  let retained=0
  for(let i=0;i<100;i++){
    const initial=drawOcean(true,15,()=>i)
    const b=startEncounter(initial,false,0,true,'ocean112','auto').battle
    const keep=b.convoy.pilotAt===660&&!!b.convoy.service
    const values=[i,100+i]
    const picked=drawDeparture(true,15,()=>values.shift())
    assert.equal(picked,keep?initial:drawOcean(true,15,()=>100+i))
    assert.equal(values.length,Number(keep))
    assert.notEqual(picked,15)
    if(keep)retained++
    const standard=[i,1]
    assert.equal(drawDeparture(false,1,()=>standard.shift()),drawOcean(false,1,()=>i))
    assert.equal(standard.length,1)
  }
  assert.ok(retained>0&&retained<100)
})
