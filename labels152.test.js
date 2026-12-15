import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {startEncounter} from './planner.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {placeLabels} from './chart-labels.js'

test('a covered symbol cannot send a leader across the inset scale key',()=>{
  const ruler={left:0,right:226,top:196,bottom:306,opaque:true}
  const marker={x:116,y:230,width:50}
  assert.equal(placeLabels([marker],[ruler],512,306).length,0)
  assert.equal(placeLabels([marker],[{...ruler,opaque:false}],512,306).length,1)
})

test('quick start wide inset retains current passage and leaves the scale unobstructed',t=>{
  const canvas=chartCanvas(t),c=canvas.getContext('2d')
  const s=startEncounter(1987,false,0,true,'ocean112')
  const map=chart(canvas,()=>{})
  map.adjust('reset',s)
  map.setInset(true)
  canvas.clientWidth=512
  canvas.clientHeight=306
  const labels=[]
  c.fillText=text=>labels.push(text)
  map.draw(s,null,{points:[]})
  assert.ok(labels.some(v=>v.includes('NORTH PASSAGE')),labels.join(' / '))
  assert.ok(!labels.some(v=>v.includes('KELDA')),labels.join(' / '))
  assert.ok(labels.some(v=>v.includes('SYMBOLS ENLARGED')))
})
