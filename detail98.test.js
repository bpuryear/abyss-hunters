import test from 'node:test'
import assert from 'node:assert/strict'
import {coursePlot} from './course-plot.js'

const base={x:0,y:0,time:0,alternate:true,gx:0,gy:8000,radius:290,gate:'Outer reach',passage:'Locked'}
const wait={...base,y:7850,time:978,trafficClosed:true,outerTraffic:'Bergen',passage:'Closed'}
const clear={...wait,y:7950,time:1165,passage:'1/12 s',trafficClosed:false}
test('detail reflects only current occupants and selected passage when scrubbing',()=>{
  const frames=[base,wait,{...wait,time:1050,ternClosed:true},{...wait,time:1080,trafficClosed:false,ternClosed:true},clear]
  const show=i=>coursePlot(frames,i)
  assert.doesNotMatch(show(0),/data-passage-detail/)
  assert.match(show(4),/1\/12 s/)
  assert.doesNotMatch(show(4),/Bergen|Tern/)
  assert.match(show(3),/Tern/)
  assert.doesNotMatch(show(3),/Bergen/)
  assert.match(show(2),/Bergen \+ Tern/)
  assert.match(show(1),/Bergen/)
  assert.doesNotMatch(show(1),/Tern/)
  assert.doesNotMatch(coursePlot([base,{...wait,alternate:false}],1),/Bergen/)
})
test('no inset over a short journey or when it would cover the course',()=>{
  assert.doesNotMatch(coursePlot([wait,clear]),/data-passage-detail/)
  const corners=[-7000,7000].flatMap(x=>[0,8000].map(y=>({...base,x,y})))
  assert.doesNotMatch(coursePlot([wait,...corners]),/data-passage-detail/)
})
test('cause remains accessible without a free inset corner and SVG text is escaped',()=>{
  const svg=coursePlot([{...wait,outerTraffic:'"<boat>'}])
  assert.doesNotMatch(svg,/data-passage-detail|<boat>/)
  assert.match(svg,/aria-label="[^"]*Blocked by &quot;&lt;boat>/)
})
