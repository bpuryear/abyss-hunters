import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {pumpAccess,waterPreview} from './damage-sheet.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'

const journal=[[0,'ocean',0],[795,'patch',null],[825,'pump',null]]
function advance(s){step(s);respond(s)}
const base=startEncounter(1987,false,0,true,'ocean')
for(let i=0;i<825;i++){
  if(i===795){order(base,'patch');respond(base)}
  advance(base)
}
order(base,'pump')
for(const [focus,expected] of [[-1,[105,107,106]],[0,[28,null,null]],[1,[null,51,null]],[2,[null,null,28]]]){
  test('Open ocean 1987 · pump priority '+focus+' matches room access and replay',()=>{
    const s=structuredClone(base)
    assert.ok(order(s,'pumpFocus',focus))
    const before=structuredClone(s)
    const forecast=pumpAccess(s,focus)
    assert.deepEqual(forecast.access,expected)
    const minute=waterPreview(s)
    assert.deepEqual(s,before)
    const opened=[null,null,null]
    for(let t=1;t<=120;t++){
      advance(s)
      assert.equal(s.battle.own.water,510-2*t)
      s.battle.own.rooms.forEach((w,i)=>{if(w<100)opened[i]??=t})
      if(t===60)assert.deepEqual(s.battle.own.rooms,minute.own.rooms)
    }
    assert.deepEqual(opened,expected)
    const saved=encodeBattle(s,[...journal,[825,'pumpFocus',focus]])
    assert.deepEqual(decodeBattle(saved).state,s)
  })
}
test('Priority lasts one pumping run, rejects invalid orders and respects deadline',()=>{
  const s=structuredClone(base)
  for(const i of [-2,3,1.5,'2',null,NaN])assert.equal(order(s,'pumpFocus',i),false)
  assert.deepEqual(s,base)
  order(s,'pumpFocus',2)
  assert.deepEqual(pumpAccess({...s,deadline:s.time+27},2).access,[null,null,null])
  order(s,'pump')
  assert.equal(order(s,'pumpFocus',2),false)
  order(s,'pump')
  assert.equal(s.battle.pumpFocus,undefined)
  order(s,'pumpFocus',1)
  order(s,'repair')
  assert.equal(s.battle.pumpFocus,undefined)
})

test('Early Stores access enables drainage but spends the time needed for Workshop',()=>{
  const s=structuredClone(base),auto=structuredClone(base)
  order(s,'pumpFocus',2)
  for(let t=0;t<28;t++){advance(s);advance(auto)}
  assert.equal(order(auto,'support',2),false)
  assert.equal(order(s,'support',2),true)
  const preview=waterPreview(s,undefined,undefined,30)
  for(let t=0;t<30;t++){advance(s);advance(auto)}
  assert.deepEqual(s.battle.own.rooms,preview.own.rooms)
  assert.equal(s.battle.own.water,264)
  assert.equal(auto.battle.own.water,394)
  assert.equal(s.battle.support.left,30)
  for(let t=0;t<60;t++){advance(s);advance(auto)}
  assert.ok(s.battle.own.rooms[0]<100)
  assert.equal(order(s,'support',0),false)
  assert.equal(order(auto,'support',0),true)
})
