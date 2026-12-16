import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {order} from './sim.js'

function inset(t,state){
  const canvas=chartCanvas(t)
  canvas.clientWidth=333
  canvas.clientHeight=268
  const map=chart(canvas)
  map.adjust('reset',state)
  map.setInset(true)
  return ()=>{
    const labels=[]
    canvas.getContext('2d').fillText=text=>{
      if(/^(East|West) exit · /.test(text))labels.push(text.replaceAll('\u00a0',' '))
    }
    map.draw(state,null,{points:[]})
    return labels
  }
}

test('regional inset uses distance to the exit edge before and after a manual selection',t=>{
  const state=startEncounter(7,false,0,true,'ocean207-2','manual')
  const labels=inset(t,state)
  assert.deepEqual(labels(),['East exit · 6.39 km'])
  assert.equal(order(state,'selectExit'),true)
  assert.deepEqual(labels(),['West exit · 7.81 km'])
})

test('legacy inset retains distance to the centre of the circle',t=>{
  const state=startEncounter(7,false,0,true,'ocean112','manual')
  assert.deepEqual(inset(t,state)(),['East exit · 6.7 km'])
})
