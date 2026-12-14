import test from 'node:test'
import assert from 'node:assert/strict'
import {placeLabels} from './chart-labels.js'

const box=(x,y)=>({left:x-18,right:x+18,top:y-18,bottom:y+18})
const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top

test('coincident markers retain separate text boxes and fixed origins',()=>{
  const marks=[88,52,75,72,53,84].map(width=>Object.freeze({x:305,y:170,width}))
  const blocks=[box(305,170),box(243,170)]
  const placed=placeLabels(marks,blocks,600,400)
  assert.equal(placed.length,marks.length)
  for(const [i,p] of placed.entries()){
    assert.equal(p.item,marks[i])
    assert.ok(![...blocks,...placed.slice(0,i)].some(b=>overlaps(p,b)))
  }
})

test('a stationary caption keeps its slot until obstructed',()=>{
  const slot={}
  const place=(side,blocks=[])=>placeLabels([{x:340,y:200,width:86,slot,side}],blocks,700,440)[0]
  const first=place(1)
  assert.equal(place(-1).left,first.left)
  const obstacle=box(first.left+30,first.cy)
  const next=place(1,[obstacle])
  assert.ok(!overlaps(next,obstacle))
  assert.deepEqual(place(1),next)
})

test('long names at the right edge flip inside the chart without clipping',()=>{
  const [placed]=placeLabels([{x:590,y:201,width:110}],[],600,400)
  assert.ok(placed.right<590&&placed.left>=34)
  assert.equal(placed.right-placed.left,110)
  assert.deepEqual(placeLabels([{x:610,y:201,width:110}],[],600,400),[])
})
