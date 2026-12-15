import test from 'node:test'
import assert from 'node:assert/strict'
import {shelf} from './shelf.js'

test('shelf fixture has independent, deterministic north-up cell centres',()=>{
  const {width,height,west,north,spacing,values}=shelf()
  assert.deepEqual([width,height,west,north,spacing],[36,18,-900,450,50])
  assert.ok(values instanceof Float32Array)
  assert.equal(values.length,width*height)
  const copy=shelf().values
  assert.deepEqual(copy,values)
  values[0]=0
  assert.ok(copy[0]<-190)
  // Missing cells are centred on (100,250), never on (100,-250).
  assert.ok(Number.isNaN(values[3*width+19]))
  assert.ok(Number.isFinite(values[14*width+19]))
  assert.ok(values[4*width+14]>values[13*width+14])
})

test('central shelf transect crosses deep water, a bank, a basin and dry land',()=>{
  const {width,values}=shelf()
  // At y=0, average the two rows straddling the transect.
  const z=i=>(values[8*width+i]+values[9*width+i])/2
  const deep=(z(2)+z(3))/2,bank=(z(13)+z(14))/2
  assert.ok(deep>=-240&&deep<=-190)
  assert.ok(Math.abs(bank+35)<2)
  assert.ok(z(20)<-190)
  assert.ok(z(27)<0)
  for(let i=28;i<width;i++)assert.ok(z(i)>0)
})
