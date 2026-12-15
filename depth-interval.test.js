import test from 'node:test'
import assert from 'node:assert/strict'
import {depthInterval} from './depth-interval.js'
const frames=[[38,38],[39,70],[40,70],[41,42],[42,42],[43,70],[44,70],[70,70]]
  .map(([depth,orderedDepth])=>({depth,orderedDepth}))
test('Depth marks distinguish a replaced order, a later repetition and the held endpoint',()=>{
  assert.deepEqual(depthInterval(frames,0),{start:0,reached:0})
  assert.deepEqual(depthInterval(frames,2),{start:1,changed:3})
  assert.deepEqual(depthInterval(frames,3),{start:3,reached:4})
  assert.deepEqual(depthInterval(frames.slice(0,7),5),{start:5})
  assert.deepEqual(depthInterval(frames,6),{start:5,reached:7})
})
