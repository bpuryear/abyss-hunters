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
