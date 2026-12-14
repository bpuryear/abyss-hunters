import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector4} from 'three'
import {breachHistory} from './breach.js'
import {integrity} from './integrity.js'
const boat=()=>({x:0,y:0,depth:30,heading:0,speed:10,time:0,battle:{own:integrity()}})
const vectors=()=>Array.from({length:8},()=>new Vector4())
test('plumes follow sampled motion through a stop, turn and depth change',()=>{
  const h=breachHistory(),s=boat(),trail=vectors()
  h.sample(s)
  s.time++;s.y=5;h.sample(s)
  s.time++;s.y=10;h.sample(s)
  s.time++;s.heading=90;s.speed=0;s.depth=32;h.sample(s)
  h.project(s,1,trail)
  assert.equal(trail[0].length(),0)
  assert.equal(h.atImpact(2).y,5)
  assert.ok(Math.abs(trail[3].x-10)<1e-6)
  assert.equal(trail[3].y,2)
  assert.equal(trail[3].w,Math.PI/2)
  h.project(s,1,trail)
  assert.equal(trail[2].x,5)
})
test('trail interpolates the short arc through north',()=>{
  const h=breachHistory(),s=boat(),trail=vectors()
  s.heading=359;h.sample(s)
  s.time++;s.heading=1;h.sample(s)
  h.project({...s,heading:0},.5,trail)
  assert.equal(trail[0].w,0)
  assert.ok(Math.abs(trail[1].w-Math.PI/180)<1e-6)
})
test('damage intensifies a stream, a patch thins it and a seal expires independently',()=>{
  const h=breachHistory(),s=boat(),m=s.battle.own
  h.sample(s)
  s.time++;m.drive=1;h.sample(s)
  const first=h.strength[0]
  s.time++;m.drive=2;m.helm=1;h.sample(s)
  assert.ok(h.strength[0]>first)
  s.time++;s.battle.patch={key:'helm',remaining:10};h.sample(s)
  assert.ok(h.strength[1]<first)
  s.time++;m.helm=0;h.sample(s)
  assert.equal(h.opened[0],1)
  assert.equal(h.closed[1],4)
  assert.deepEqual([...h.scars],[2,1,0])
  s.time++;m.helm=1;h.sample(s)
  assert.equal(h.opened[1],5)
  assert.equal(h.closed[1],null)
  s.time=0;m.drive=0;h.sample(s)
  assert.equal(h.opened[0],undefined)
  assert.deepEqual([...h.scars],[0,1,0])
  assert.equal(h.opened[1],-8)
})
