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
    assert.equal(laneReadout(s,'main').text,'Clear · closes 01:40–02:30')
    assert.equal(laneReadout(s,'alternate').text,'Open')
    s.time=100
    assert.equal(laneReadout(s,'main').text,'Closed · Crossing traffic · 50 s left')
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
    assert.equal(nodes.mainLane.lastElementChild.textContent,'Clear · '+label.toLowerCase())
    assert.match(nodes.mainLane.lastElementChild.title,/Transit clears at 02:30/)

  }
})

test('an arrival warning never hides earlier traffic or recolors a current closure',()=>{
  const s=separateWindows('ocean')
  s.battle.sweep={lane:'main',enter:30,clear:60}
  const nodes={},flags={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(k,v){flags[id+k]=v}},setAttribute(){}}
  updateWatchLine(s,get,get,true,{arrival:100})
  assert.match(nodes.mainLane.lastElementChild.textContent,/Tern inbound/)
  assert.match(nodes.mainLane.lastElementChild.title,/Transit at entry/)
  s.time=100
  s.battle.sweep.done=true
  updateWatchLine(s,get,get,true,{arrival:5})
  assert.equal(flags.mainLaneclosed,true)
  assert.equal(flags.mainLaneinbound,false)
  assert.equal(nodes.mainLane.lastElementChild.title,'')
})

test('compact return preserves both exits and yields to timing and reset warnings',()=>{
  const s=startEncounter(1987,false,0,true,'ocean199-2','manual')
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  for(const [lane,name] of [['main','East'],['alternate','West']]){
    s.battle.traffic.diverted=lane==='alternate'
    const summary=updateWatchLine(s,get,get,true,{})
    assert.equal(summary.heading,get(lane+'Lane').firstElementChild)
    assert.equal(summary.text,'◆ Return · '+name+' · Hold '+s.battle.traffic[lane].hold+' s')
    assert.equal(updateWatchLine(s,get,get,true,{arrival:12}),undefined)
    assert.equal(updateWatchLine(s,get,get,true,{},undefined,{lane,seconds:6,time:0,detail:'Left circle'}),undefined)
    assert.match(summary.heading.textContent,/6 s lost/)
  }
})

test('Tern overlapping a crossing blocks the lane through the later deadline',()=>{
  const s=separateWindows('ocean')
  s.battle.sweep={lane:'main',enter:120,clear:180}
  const ship=s.contacts.find(v=>v.id==='C06')
  s.time=110
  assert.equal(laneReadout(s,'main').text,'Transit then Tern · 01:10 left')
  const {x,y}=s.battle.traffic.main
  Object.assign(ship,{x,y})
  s.time=120
  assert.equal(laneReadout(s,'main').text,'Tern + transit · 01:00 left')
  s.time=150
  assert.equal(laneReadout(s,'main').text,'Tern holds · 00:30 left')
})
