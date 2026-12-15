import {startEncounter} from './planner.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sortie,order} from './sim.js'
import {newTheatre} from './breakwater.js'
import {loadPatrol,savePatrol} from './save.js'

const legacy = state => JSON.stringify(state)
  .replaceAll('East exit','North passage')
  .replaceAll('West exit','Outer reach')
const read = raw => loadPatrol({getItem:()=>raw}).state

for (const [region,alternate] of [[undefined,false],[2,false],[2,true]]) {
  const name = alternate?'West exit':'East exit'
  test('Legacy fleet restores '+name+(region===undefined?' without traffic':' with traffic'),()=>{
    const state=sortie(newTheatre(1987,region),0)
    if(alternate)assert.ok(order(state,'divert'))
    assert.equal(state.goal.name,name)
    state.log.push('East exit closed. West exit open.')
    state.battle.report='Return via '+name+'.'
    const raw=legacy(state)
    const restored=read(raw)
    assert.deepEqual(restored,state)
    const store={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
    assert.ok(savePatrol(restored,store))
    assert.deepEqual(loadPatrol(store).state,state)
    if(region!==undefined){
      assert.ok(order(restored,'divert'))
      assert.equal(restored.goal.name,alternate?'East exit':'West exit')
    }
  })
}

test('Legacy labels do not bypass route validation',()=>{
  const raw=legacy(sortie(newTheatre(1987,2),0))
  for(const change of [
    s=>s.goal.name='North passage extra',
    s=>s.goal.name='Outer reach',
    s=>s.battle.plan.stops[0].hold++,
    s=>s.battle.traffic.opens++
  ]){
    const s=JSON.parse(raw)
    change(s)
    assert.equal(read(JSON.stringify(s)),null)
  }
})

test('Another fleet assignment retains its own labels and log',()=>{
  const state=sortie(newTheatre(1987,2),1)
  state.log.push('Outer reach')
  assert.deepEqual(read(JSON.stringify(state)),state)
})

test('Setting the departure exit never reports a switch, even on an alternate start',()=>{
  for(const mode of ['crossing','ocean165-2','ocean166-2','kelda155','sealed']){
    const s=startEncounter(1987,true,0,true,mode)
    assert.equal(s.goal.name,'West exit')
    assert.equal(s.log.length,1)
    assert.deepEqual(s.logTimes,[0])
    assert.doesNotMatch(s.log[0],/route changed|East exit/)
    order(s,'divert')
    assert.equal(s.log[0],'Return route changed to East exit.')
  }
})
