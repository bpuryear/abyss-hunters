import assert from 'node:assert/strict'
import {test} from 'node:test'
import {depthMotion} from './sound.js'
import {marineSnow} from './marine-snow.js'

test('depth feedback follows actual simulation ticks at different frame rates',()=>{
  for(const fps of [30,60])for(const rate of [1,4]){
    const read=depthMotion(),s={time:0,depth:38,targetDepth:80}
    const depths=[38,39,40,40,39,39]
    for(let i=0;i<6*fps/rate;i++){
      const tick=Math.floor(i*rate/fps)
      s.time=tick
      s.depth=depths[tick]
      assert.equal(read(s,false),[0,1,1,0,-1,0][tick])
    }
  }
})
test('no continued dive during pause, rewind, result, or change of boat',()=>{
  const read=depthMotion(),s={time:1,depth:21}
  assert.equal(read(s,false),0)
  s.time++;s.depth++
  assert.equal(read(s,false),1)
  assert.equal(read(s,true),0)
  assert.equal(read(s,false),0)
  s.time=0;s.depth=18
  assert.equal(read(s,false),0)
  assert.equal(read({...s,time:20,depth:45},false),0)
  assert.equal(read(null,true),0)
  read(s,false)
  s.time++;s.depth--;s.result='win'
  assert.equal(read(s,false),0)
})
test('near and far particles share the deterministic point buffer and material',()=>{
  const a=marineSnow({}),b=marineSnow({})
  assert.equal(a.isPoints,true)
  assert.equal(a.geometry.attributes.position.count,3500)
  assert.equal(a.geometry.groups.length,0)
  assert.equal(a.material.depthWrite,false)
  assert.deepEqual(a.geometry.attributes.position.array,b.geometry.attributes.position.array)
})
