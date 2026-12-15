import test from 'node:test'
import assert from 'node:assert/strict'
import {crewDrill} from './single-check.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {crewMargin} from './support-cost.js'
import {supportState} from './support.js'
import {waterPreview,damageSheet} from './damage-sheet.js'

function advance(s,t){
  while(s.time<t&&!s.result){step(s);respond(s)}
  assert.equal(s.time,t)
}

test('Workshop access at job completion is distinct from the remaining budget',()=>{
  for(const [i,at,water,blocked] of [[1,198,51,true],[2,213,31,false]]){
    const {state:s}=crewDrill()
    const before=structuredClone(s)
    const c=waterPreview(s,undefined,i).completion
    assert.equal(c.time,at)
    assert.equal(Math.floor(c.rooms[0]/2),water)
    assert.deepEqual(s,before)
    assert.ok(order(s,'support',i))
    advance(s,at)
    assert.deepEqual(s.battle.own.rooms,c.rooms)
    assert.equal(supportState(s,0).blocked,blocked)
    assert.equal(supportState(s,0).available,false)
  }
})

test('one more crew second prevents kit delivery after the drive reopens',()=>{
  for(const spent of [15,16]){
    const {state:s}=crewDrill()
    order(s,'support',2)
    order(s,'repair')
    assert.doesNotMatch(damageSheet(s,false,'support'),/data-detail="pump"/)
    for(let n=0;n<=15;n++){
      advance(s,183+n)
      assert.deepEqual(crewMargin(s,2),{spare:15-n,jobs:['Workshop']})
    }
    assert.match(damageSheet(s,false,'support'),/Pause now to keep time for Workshop/)
    advance(s,183+spent)
    if(spent===16)assert.equal(crewMargin(s,2),null)
    assert.ok(order(s,'support',-1))
    advance(s,243)
    assert.equal(supportState(s,0).blocked,false)
    assert.equal(order(s,'support',0),spent===15)
    advance(s,285)
    assert.equal(s.repairs,spent===15?2:1)
  }
})

test('coincident limits are grouped and a held job cannot spend its margin',()=>{
  const {state:s}=crewDrill()
  const team=s.battle.support
  team.left=30
  team.progress=[3,0,15]
  assert.deepEqual(crewMargin(s,0),{jobs:['Quarters','Stores'],spare:15})
  advance(s,186)
  assert.equal(s.battle.support.left,30)
  assert.equal(crewMargin(s,0).spare,15)
})

test('the deadline can close an alternative before its crew budget runs out',()=>{
  const {state:s}=crewDrill()
  s.deadline=s.time+45
  assert.deepEqual(crewMargin(s,2),{jobs:['Workshop'],spare:3})
  assert.match(damageSheet(s,false,'support'),/Limit to 3s to keep time for Workshop/)
  order(s,'support',2)
  advance(s,186)
  assert.equal(crewMargin(s,2).spare,0)
  assert.match(damageSheet(s,false,'support'),/Switch now to keep time for Workshop/)
  advance(s,187)
  assert.equal(crewMargin(s,2),null)
})

test('a proposed job uses predicted access while pumps show the current order',()=>{
  const {state:s}=crewDrill()
  order(s,'pump')
  const html=damageSheet(s,false,'support')
  assert.match(html,/Current orders · Auto forecast/)
  assert.match(html,/03:18 · Drive 28% · Workshop open/)
  assert.match(html,/Next · Workshop or Stores/)
})
