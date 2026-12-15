import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

for(const outer of [false,true])test('booked pilot stays on the '+(outer?'Outer':'North')+' chart label',t=>{
  const s=startEncounter(1,outer,2,true,'kelda155','auto')
  while(s.time<180)step(s)
  const canvas=chartCanvas(t),labels=[]
  canvas.getContext('2d').fillText=text=>labels.push(text)
  const map=chart(canvas)
  map.adjust('reset',s)
  function captions(){
    labels.length=0
    map.draw(s,null,{points:[]})
    return labels.filter(text=>/NORTH PASSAGE|OUTER REACH/.test(text))
  }
  assert.ok(captions().every(line=>!line.includes('PILOT')))
  assert.ok(order(s,'bookWatch'))
  function verify(){
    const gates=captions()
    assert.equal(gates.length,2,JSON.stringify(labels))
    const booked=gates.filter(line=>line.includes('PILOT'))
    assert.equal(booked.length,1)
    assert.match(booked[0],outer?/OUTER REACH · PILOT · (CLEAR NOW|CLOSED)/:/NORTH PASSAGE · PILOT · (CLEAR NOW|CLOSED)/)
  }
  verify()
  assert.ok(order(s,'divert'))
  verify()
  map.setInset(true)
  assert.ok(captions().every(line=>!line.includes('PILOT')))
})
