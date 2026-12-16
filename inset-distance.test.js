import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {order} from './sim.js'
import {decodeBattle} from './single-check.js'
import {watchView} from './watch-view.js'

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

test('the 21:59 exit caption clears the split convoy at both compact widths',t=>{
  const raw='[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]'
  const state=watchView(decodeBattle(raw).state)
  const canvas=chartCanvas(t),c=canvas.getContext('2d')
  const map=chart(canvas)
  map.adjust('reset',state)
  map.setInset(true)
  canvas.clientHeight=210
  for(const width of [238,265]){
    canvas.clientWidth=width
    const markers=[],labels=[]
    c.arc=(x,y,r)=>{if(r===3)markers.push({x,y})}
    c.fillText=(text,x,y)=>{
      if(text.startsWith('East exit'))labels.push({text,x,y})
    }
    map.draw(state,null,{points:[]})
    assert.equal(markers.length,4)
    assert.equal(labels.length,1)
    const {text,x,y}=labels[0]
    assert.equal(text.replaceAll('\u00a0',' '),'East exit · 5.74 km')
    const half=c.measureText(text).width/2
    assert.ok(x-half>=0&&x+half<=width&&y>=14&&y<canvas.clientHeight-24)
    for(const point of markers)
      assert.ok(Math.abs(point.x-x)>half+4||Math.abs(point.y-(y-5))>=13)
  }
})
