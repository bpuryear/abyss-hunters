import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {convoyImpact} from './convoy-impact.js'
import {reviewFrame} from './review.js'
import {updateWatchLine} from './watch-line.js'
import {watchView} from './watch-view.js'

for(const outer of [false,true])test('fixed regional booking remains visible at '+(outer?'West':'East')+' after switching',t=>{
  const s=startEncounter(7,outer,0,true,'ocean199-2','manual')
  const b=s.battle
  while(s.time<160)step(s)
  assert.match(convoyImpact(s),/If Fjord/)
  const canvas=chartCanvas(t),labels=[]
  canvas.getContext('2d').fillText=text=>labels.push(text)
  const map=chart(canvas)
  map.adjust('reset',s)
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},classList:{toggle(){}},setAttribute(){}}
  const lane=outer?'alternate':'main',name=b.traffic[lane].name
  const times=outer?'East 210 s · West 90 s':'East 90 s · West 210 s'
  const terms=name+' booked\nCurrent waits · '+times
  function verify(){
    const visible=watchView(s)
    assert.equal(convoyImpact(visible),terms)
    updateWatchLine(visible,get,get,true,{arrival:180})
    const titles=['main','alternate'].map(key=>get(key+'Lane').firstElementChild.textContent)
    assert.equal(titles.filter(x=>x.includes('Booked')).length,1)
    assert.match(titles[Number(outer)],/Booked · 90 s/)
    labels.length=0
    map.draw(visible,null,{points:[]})
    const booked=labels.filter(label=>label.includes('BOOKED'))
    assert.deepEqual(booked,[name.toUpperCase()+' · BOOKED'])
  }
  assert.ok(order(s,'bookExit'))
  assert.equal(reviewFrame(s).booking,undefined)
  verify()
  step(s)
  assert.equal(reviewFrame(s).booking,name+' booked · '+times)
  assert.ok(order(s,'selectExit'))
  verify()
  step(s)
  assert.equal(reviewFrame(s).booking,undefined)
  const {x,y}=b.traffic.alternate
  Object.assign(b.convoy.members[1],{x,y})
  assert.equal(convoyImpact(s),'Bergen in West exit'+(outer?'.':' · Exit closed.')+'\n'+terms)
})
