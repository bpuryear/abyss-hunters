import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {viewAngle,showAngle} from './view-angle.js'

test('camera bearing follows east X and north negative Z and suppresses overhead views',()=>{
  const el={style:{setProperty(key,val){this[key]=val}}}
  for(const [x,z,a,label] of [[0,-1,0,'000° N'],[1,0,90,'090° E'],[0,1,180,'180° S'],[-1,0,270,'270° W'],[-.001,-1,0,'000° N'],[-.7,-.7,315,'315° NW']]){
    assert.equal(viewAngle({x,z},0),a)
    showAngle(el,a)
    assert.equal(el.textContent,'View '+label)
    assert.equal(el.style['--direction'],a+'deg')
  }
  assert.equal(viewAngle({x:0,z:-1},36),36)
  assert.equal(viewAngle({x:1,z:0},315),45)
  assert.equal(viewAngle({x:-1,z:0},36),306)
  assert.equal(viewAngle({x:.01,z:.01},0),null)
  showAngle(el,null)
  assert.equal(el.textContent,'')
})
test('saved pair survives camera handoff, temporary framing and subsequent chart detachment',t=>{
  const s=startEncounter(1987,false,0,true,'ocean112')
  const map=chart(chartCanvas(t))
  map.adjust('reset',s)
  map.adjust('pair',s,'G2')
  map.setInset(true)
  assert.equal(map.subject('G3'),'G3')
  map.setInset(false)
  assert.equal(map.subject('G3'),'G2')
  const restore=map.bookmark()
  map.adjust('frame',s)
  assert.equal(map.subject('G1'),'G1')
  restore()
  assert.equal(map.subject(null),'G2')
  map.adjust('in',s)
  assert.equal(map.subject('G1'),'G1')
  map.adjust('hulls',s,null)
  map.setInset(true)
  map.setInset(false)
  assert.equal(map.subject('G2'),null)
  map.adjust('reset',s)
  assert.equal(map.subject('G2'),'G2')
})
