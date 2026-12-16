import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'

function setup(t){
  const canvas=chartCanvas(t),orders=[]
  const s=startEncounter(1987,false,0,true,'ocean166-0','manual')
  const map=chart(canvas,p=>orders.push(p),id=>orders.push(id))
  const draw=()=>map.draw(s,null,{points:[]})
  map.adjust('reset',s)
  draw()
  return {canvas,map,orders,draw}
}

test('arrow panning matches a drag at both chart scales without issuing an order',t=>{
  const {canvas,map,orders}=setup(t)
  const point={pointerId:1,offsetX:87,offsetY:150}
  const samePoint=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8)
  function sample(){
    canvas.onpointerdown(point)
    canvas.onpointerup(point)
    return orders.pop()
  }
  for(const key of ['=','-']){
    assert.equal(map.navigate(key),true)
    const start=sample()
    assert.ok(Number.isFinite(start.x))
    assert.ok(map.navigate('ArrowRight'))
    assert.ok(map.navigate('ArrowDown'))
    const pan=sample()
    assert.ok(pan.x>start.x&&pan.y<start.y)
    assert.ok(map.navigate('ArrowUp'))
    assert.ok(map.navigate('ArrowLeft'))
    samePoint(sample(),start)
    canvas.onpointerdown(point)
    canvas.onpointermove({...point,offsetX:7,offsetY:70})
    canvas.onpointerup({...point,offsetX:7,offsetY:70})
    samePoint(sample(),pan)
    assert.deepEqual(orders,[])
  }
})

test('navigation cancels a pending pointer click and ignores unrelated keys, hidden maps and insets',t=>{
  const {canvas,map,orders,draw}=setup(t)
  const point={pointerId:7,offsetX:100,offsetY:115}
  canvas.onpointerdown(point)
  assert.ok(map.navigate('+'))
  canvas.onpointerup(point)
  assert.deepEqual(orders,[])
  for(const key of ['Enter','Home','v','Escape',' '])assert.equal(map.navigate(key),false)
  canvas.hidden=true
  assert.equal(map.navigate('ArrowLeft'),false)
  canvas.hidden=false
  map.setInset(true)
  draw()
  assert.equal(map.navigate('ArrowLeft'),false)
})
