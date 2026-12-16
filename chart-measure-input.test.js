import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {measureTool} from './chart-measure.js'

test('measurement intercepts ship clicks, ignores drags and cannot steer on release after Escape',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
  const tool=measureTool()
  tool.start()
  const measure={active:true,place:tool.place,display:local=>local?tool.points:null}
  let selection,heading
  const map=chart(canvas,p=>heading=p,id=>selection=id,undefined,undefined,null,null,measure)
  const member=s.battle.convoy.members[1]
  map.adjust('reset',s)
  map.adjust('hulls',s)
  const paint=()=>map.draw(s,null,{points:[]},member.id)
  paint()
  const center={offsetX:489,offsetY:255,pointerId:7}
  canvas.onpointerdown(center)
  canvas.onpointerup(center)
  assert.deepEqual(tool.points,[{x:member.x,y:member.y}])
  const side={...center,offsetX:600}
  canvas.onpointerdown(center)
  canvas.onpointermove(side)
  canvas.onpointerup(side)
  assert.equal(tool.points.length,1)
  canvas.onpointerdown(side)
  measure.active=false
  canvas.onpointerup(side)
  assert.equal(heading,undefined)
  assert.equal(selection,undefined)
  assert.equal(tool.points.length,1)
  map.adjust('hulls',s)
  paint()
  canvas.onpointerdown(center)
  canvas.onpointerup(center)
  assert.equal(selection,member.id)
})

test('Enter marks the visible center, releases pending clicks and keeps fine pan proportional',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
  const tool=measureTool()
  tool.start()
  let cursor,released
  const blocks=[{left:470,right:510,top:240,bottom:270}]
  const measure={
    active:true,
    get label(){return tool.label},
    get picking(){return tool.points.length===1},
    place(point){tool.place(point);paint()},
    display(local,preview){cursor=preview;return local?tool.points:null}
  }
  const map=chart(canvas,assert.fail,assert.fail,undefined,undefined,null,null,measure,null,()=>blocks)
  const paint=()=>map.draw(s,null,{points:[]})
  map.adjust('reset',s)
  paint()
  assert.ok(map.navigate('Enter'))
  assert.equal(tool.points.length,0)
  blocks.pop()
  canvas.hasPointerCapture=()=>true
  canvas.releasePointerCapture=id=>released=id
  const pending={pointerId:4,offsetX:630,offsetY:220}
  canvas.onpointerdown(pending)
  map.navigate('Enter')
  canvas.onpointerup(pending)
  assert.equal(released,4)
  const [a]=tool.points
  map.navigate('Enter')
  assert.equal(tool.points.length,1)
  map.navigate('ArrowRight',true)
  const fine=cursor.x-a.x
  assert.ok(fine>0)
  map.navigate('ArrowRight')
  assert.ok(Math.abs(cursor.x-a.x-11*fine)<1e-6)
  assert.equal(tool.completed.length,0)
  const b=cursor
  map.navigate('+')
  assert.deepEqual(cursor,b)
  map.navigate('Enter')
  map.navigate('ArrowUp')
  assert.deepEqual(tool.completed,[a,b])
  measure.active=false
  assert.equal(map.navigate('Enter'),false)
})
