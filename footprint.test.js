import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sampleHull,hullBed} from './footprint.js'

test('A ridge between centre and bow limits clearance across the beam',()=>{
  const samples=[]
  const bed={elevation(x,y){
    samples.push([x,y])
    return x===6.75&&y===21.25?-19:-30
  }}
  assert.deepEqual(sampleHull(bed,0,0,0),{floor:19,bay:2})
  assert.equal(new Set(samples.map(String)).size,15)
})

test('The limiting end follows the turn and a flat bottom favours the centre',()=>{
  const bed={elevation:x=>-60+x}
  assert.deepEqual(sampleHull(bed,0,0,90),{floor:17.5,bay:2})
  assert.deepEqual(sampleHull(bed,0,0,270),{floor:17.5,bay:0})
  assert.deepEqual(sampleHull({elevation:()=>-60},0,0,180),{floor:60,bay:1})
})

test('Unknown coverage stops movement and only the same pose reuses samples',()=>{
  let calls=0
  const bed={elevation:x=>{calls++;return x>5?null:-20}}
  const s={x:0,y:1,heading:0}
  assert.equal(hullBed(s,bed).floor,0)
  hullBed(s,bed)
  assert.equal(calls,15)
  s.x=-10
  assert.equal(hullBed(s,bed).floor,20)
  s.heading=90
  assert.equal(hullBed(s,bed).floor,0)
  assert.equal(calls,45)
  assert.equal(hullBed(s,{elevation:()=>-30}).floor,30)
})
