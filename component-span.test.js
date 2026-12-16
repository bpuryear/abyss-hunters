import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {componentSpan} from './tools/component-span.mjs'

test('a seam duplicate keeps a small face with its parent while a separate detail can drop',()=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([
    0,0,0, 0,.1,0, .2,0,0,
    .2,0,0, 1,0,0, 1,1,0,
    0,0,.01, 0,.1,.01, .2,0,.01
  ],3))
  g.setIndex([0,1,2,3,4,5,6,7,8])
  const span=componentSpan(g)
  for(let i=0;i<6;i++)assert.equal(span(i),1)
  for(let i=6;i<9;i++)assert.ok(span(i)<.4)
})
