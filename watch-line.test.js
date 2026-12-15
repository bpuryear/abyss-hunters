import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {laneReadout,updateWatchLine} from './watch-line.js'

function separateWindows(mode){
  const s=startEncounter(3,false,0,true,mode)
  Object.assign(s.battle.traffic,{closes:100,opens:150})
  s.battle.sweep={lane:'main',enter:170,clear:220}
  return s
}

test('earlier transit is visible through closure and yields to later Tern on opening',()=>{
  for(const mode of [true,'ocean']){
    const s=separateWindows(mode)
    s.time=99
    assert.equal(laneReadout(s,'main').text,'Blocked · 01:40–02:30')
    assert.equal(laneReadout(s,'alternate').text,'Open')
    s.time=100
    assert.equal(laneReadout(s,'main').text,'Transit · 00:50 left')
    s.time=150
    assert.equal(laneReadout(s,'main').text,'Tern inbound · 02:50–03:40')
  }
})

test('earlier Tern stays first and adjoining windows still merge',()=>{
  const s=separateWindows('ocean')
  s.battle.sweep={lane:'main',enter:40,clear:99}
  assert.equal(laneReadout(s,'main').text,'Tern inbound · 00:40–01:39')
  s.battle.sweep.clear=100
  assert.equal(laneReadout(s,'main').text,'Tern + transit · 00:40–02:30')
})

test('arrival conflict still overrides the schedule on the selected passage',()=>{
  const s=separateWindows('ocean')
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  for(const [arrival,label] of [[90,'Transit during hold'],[100,'Transit at entry']]){
    updateWatchLine(s,get,get,true,{arrival})
    assert.equal(nodes.mainLane.lastElementChild.textContent,label+' · 02:30')
  }
})
