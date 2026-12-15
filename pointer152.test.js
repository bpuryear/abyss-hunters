import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'

function setup(t){
  const canvas=chartCanvas(t),orders=[]
  const s=startEncounter(1987,false,0,true,'ocean112')
  const map=chart(canvas,p=>orders.push(p),id=>orders.push(id),()=>false)
  const draw=()=>map.draw(s,null,{points:[]})
  map.adjust('reset',s)
  draw()
  map.setInset(true)
  canvas.clientWidth=280
  canvas.clientHeight=180
  draw()
  return {canvas,map,orders,draw}
}
const point={pointerId:1,offsetX:70,offsetY:70}

test('changing inset layout or resizing before release cancels a pending click',t=>{
  const {canvas,map,orders,draw}=setup(t)
  for(const change of [
    ()=>map.setInset(true),
    ()=>map.setInset(false),
    ()=>{canvas.clientWidth+=30;draw()},
    ()=>{canvas.clientHeight+=40},
    ()=>map.adjust('in')
  ]){
    canvas.onpointerdown(point)
    change()
    canvas.onpointerup(point)
    assert.deepEqual(orders,[])
    draw()
  }
  canvas.onpointerdown(point)
  canvas.onpointerup(point)
  assert.equal(orders.length,1)
})

test('lost capture, cancellation and a fast pan issue no orders',t=>{
  const {canvas,orders}=setup(t)
  for(const cancel of [canvas.onlostpointercapture,canvas.onpointercancel]){
    canvas.onpointerdown(point)
    cancel(point)
    canvas.onpointerup(point)
  }
  canvas.onpointerdown(point)
  canvas.onpointerup({...point,offsetX:120})
  assert.deepEqual(orders,[])
})

test('a second pointer cannot pan, cancel or release the first click',t=>{
  const {canvas,orders}=setup(t)
  const other={...point,pointerId:2,offsetX:100}
  canvas.onpointerdown(point)
  canvas.onpointerdown(other)
  canvas.onpointermove({...other,offsetX:180})
  canvas.onlostpointercapture(other)
  canvas.onpointerup(other)
  assert.deepEqual(orders,[])
  canvas.onpointerup(point)
  assert.equal(orders.length,1)
})
