import test from 'node:test'
import assert from 'node:assert/strict'
import {pairFrame} from './chart-frame.js'

function check(a,b,w,h){
  const frame=pairFrame(a,b,w,h)
  const {x,y,scale}=frame
  assert.ok(Number.isFinite(scale)&&scale>0)
  assert.equal(x,(a.x+b.x)/2)
  assert.equal(y,(a.y+b.y)/2)
  assert.deepEqual(pairFrame(b,a,w,h),frame)
  assert.ok(h/scale>=800-1e-8)
  for(const boat of [a,b]){
    const left=w/2+(boat.x-x)*scale
    const top=h/2-(boat.y-y)*scale
    assert.ok(Math.min(left,w-left)>=(w>230?115:w/4)-1e-8)
    assert.ok(Math.min(top,h-top)>=(h>180?90:h/4)-1e-8)
  }
  return scale
}

test('pair framing fits both chart labels at the limiting axis',()=>{
  const sable=Object.freeze({x:-13000,y:9500})
  assert.equal(check(sable,{x:12000,y:9500},1230,720),1000/25000)
  assert.equal(check(sable,{x:-13000,y:-8500},1230,720),540/18000)
  const watched=Object.freeze({x:11150,y:-9120})
  for(const [w,h] of [[978,510],[1920,800],[640,900],[315,300]])check(sable,watched,w,h)
})

test('nearby or coincident vessels keep at least 800 m in view vertically',()=>{
  const sable={x:130,y:-270}
  assert.equal(check(sable,sable,1280,720),720/800)
  assert.equal(check(sable,{x:180,y:-160},1280,720),720/800)
})

test('inset framing preserves full margins on each axis that can fit them',()=>{
  const a={x:0,y:0},b={x:650,y:1300}
  for(const w of [1,180,230,231,680]){
    for(const h of [1,120,180,181,510])check(a,b,w,h)
  }
  assert.ok(pairFrame(a,b,0,0).scale>0)
})
