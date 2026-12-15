import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aheadGraph,aheadIndex,firstHazard} from './ahead-graph.js'

const point=t=>({t,depth:40,limit:150,floor:190})

test('Profile pointer clamps both margins and selects the nearest time',()=>{
  const points=[0,30,120].map(point)
  const fraction=t=>(53+680*t/120)/760
  for(const f of [-1,0,fraction(0),fraction(14)])assert.equal(aheadIndex(f,points),0)
  for(const t of [16,30,74])assert.equal(aheadIndex(fraction(t),points),1)
  for(const f of [fraction(76),fraction(120),1,2])assert.equal(aheadIndex(f,points),2)
})

test('Empty and immediate-stop forecasts have no future sample',()=>{
  assert.equal(aheadIndex(.5,[]),-1)
  assert.equal(aheadGraph([]),'')
  const points=[point(0)]
  assert.equal(aheadIndex(1,points),0)
  const svg=aheadGraph(points,360)
  assert.match(svg,/>Now<\/text>/)
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|Seabed beyond|\+0:00/)
})

test('Deep water retains the keel scale and marks the off-scale seabed',()=>{
  const points=[0,180,360].map(t=>({...point(t),floor:3000}))
  const svg=aheadGraph(points,2)
  assert.match(svg,/↓ Seabed beyond 300 m/)
  assert.match(svg,/\+6:00/)
  assert.match(svg,/<circle cx="733" cy="23.05"/)
  assert.doesNotMatch(svg,/NaN|Infinity|undefined/)
})

test('first hazard stays pinned independently of the inspection cursor',()=>{
  const points=[0,10,20,30].map(point)
  assert.equal(firstHazard(points),-1)
  assert.doesNotMatch(aheadGraph(points),/data-hazard/)
  points[2].grounded=true
  points[3].coastStop=true
  assert.equal(firstHazard(points),2)
  for(const cursor of [0,2,3]){
    const svg=aheadGraph(points,cursor)
    assert.match(svg,/data-hazard="20" transform="translate\(506.33 /)
    assert.equal(svg.match(/non-scaling-stroke/g).length,3)
  }
  points[1].depth=points[1].limit
  assert.equal(firstHazard(points),2)
  points[1].depth++
  assert.equal(firstHazard(points),1)
  points[0].coastStop=true
  assert.equal(firstHazard(points),0)
})
