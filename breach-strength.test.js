import {test} from 'node:test'
import assert from 'node:assert/strict'
import {breachHistory} from './breach.js'
import {patchSeconds} from './patch.js'

function fixture(){
  const h=breachHistory(),out=new Float32Array(27).fill(-1)
  const tick=(time,drive=0,helm=0,trim=0,patch)=>{
    h.sample({time,x:0,y:0,depth:30,heading:0,speed:0,battle:{own:{drive,helm,trim},patch}})
    h.profile(out)
  }
  return {h,out,tick}
}

test('strength samples retain their own intensity through patch, closure and reopening',()=>{
  const {h,out,tick}=fixture()
  tick(0)
  tick(1,1,2)
  tick(2,1,2,1,{key:'helm',remaining:patchSeconds/2})
  tick(3,0,0,1)
  tick(4,2)
  const expected=new Float32Array(27)
  expected.set([1.48,0,0, 0,0,1.12, 1.12,1.48*.75,1.12, 1.12,1.48,0])
  assert.deepEqual(out,expected)
  out.fill(42)
  h.profile(out)
  assert.deepEqual(out,expected)
})

test('the last row retains age eight, then expires, including across missed samples',()=>{
  const {out,tick}=fixture()
  tick(0,0,0,2)
  tick(8)
  assert.equal(out[26],Math.fround(1.48))
  assert.ok(out.slice(0,26).every(x=>x===0))
  tick(9)
  assert.ok(out.every(x=>x===0))
  tick(10,1)
  tick(20)
  assert.ok(out.every(x=>x===0))
})

test('new history, repeated ticks and rewinds clear old emissions',()=>{
  const {h,out,tick}=fixture()
  h.profile(out)
  assert.ok(out.every(x=>x===0))
  tick(12,1,1,1)
  tick(13,2,2,2)
  tick(13,0,1)
  assert.equal(out[1],Math.fround(1.12))
  assert.ok(out.slice(2).every(x=>x===0))
  tick(0)
  assert.ok(out.every(x=>x===0))
})
