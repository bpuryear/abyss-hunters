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
