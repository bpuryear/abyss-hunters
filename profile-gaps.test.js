import test from 'node:test'
import assert from 'node:assert/strict'
import {nearestTime} from './profile-link.js'

// At close zoom these successive positions are 24 CSS pixels apart.
const path=[0,12,24,36].map((x,t)=>({t,x,y:0}))

test('a close-zoom track stays selectable between forecast seconds',()=>{
  for(let px=15;px<=72;px++){
    const expected=Math.ceil(px/24-.5)
    assert.equal(nearestTime(path,px/2,0,2),expected)
  }
  assert.equal(nearestTime(path,18,3.5,2),1)
  assert.equal(nearestTime(path,18.1,-3.5,2),2)
  assert.equal(nearestTime(path,18,3.51,2),-1)
  assert.equal(nearestTime(path,40,0,2),-1)
  assert.equal(nearestTime(path,7,0,2),-1)
})

test('gaps do not bridge missing times, and overlapping legs prefer the first visit',()=>{
  assert.equal(nearestTime([path[0],path[2]],18,0,2),-1)
  const reverse=[...path,{t:4,x:36,y:0},{t:5,x:24,y:0}]
  assert.equal(nearestTime(reverse,30,0,2),2)
})
