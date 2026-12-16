import {patrolOrders} from './theatre-ui.js'
import {decodeBattle} from './single-check.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {updateWatchLine} from './watch-line.js'
import {order} from './sim.js'

function headings(s){
  const nodes={}
  const element=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  updateWatchLine(s,element,element,true,{})
  return ['mainLane','alternateLane'].map(id=>nodes[id].firstElementChild.textContent)
}

test('the future return label follows the selected exit and clears when return becomes current',()=>{
  for(const mode of ['ocean172-2','ocean207-2']){
    const s=startEncounter(1987,false,0,true,mode,'manual')
    for(const lane of [0,1]){
      const titles=headings(s)
      assert.equal(titles[lane],'◆ Return · '+(lane?'West':'East')+' · '+s.goal.hold+' s')
      assert.doesNotMatch(titles[1-lane],/Return|Step 2/)
      if(!lane)assert.ok(order(s,'selectExit'))
    }
    s.battle.secured=true
    assert.doesNotMatch(headings(s).join(' '),/Return ·|Step 2/)
  }
})

test('entering early preserves the assignment clock and distinguishes position from hold progress',()=>{
  // Manual passage into East at 12:45, before traffic and the 22:00 deadline.
  const {state:s}=decodeBattle('[99,7,765,[[0,"ocean204-2",0,"manual"],[0,"heading",24],[0,"speed",16]],1926983023]')
  assert.equal(patrolOrders(s),'Hunt Petrel by 22:00 · Hold locked')
  assert.equal(headings(s)[0],'◆ East · Inside · Hold 12 s')
  assert.equal(s.battle.plan.seconds,0)
  assert.ok(order(s,'selectExit'))
  assert.match(patrolOrders(s),/by 22:00\nThen · West exit/)
  assert.doesNotMatch(headings(s).join(' '),/Inside/)
  assert.deepEqual([s.targetHeading,s.targetSpeed,s.targetDepth],[24,16,38])
  assert.ok(order(s,'selectExit'))
  s.battle.secured=s.time
  assert.match(patrolOrders(s),/^Now · East exit · stay inside/)
  s.battle.plan.seconds=1
  assert.equal(headings(s)[0],'◆ East · 1/12 s')
})
