import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {pinView,pinnedView} from './stationary-view.js'

function check(actual,expected){
  assert.equal(Object.getPrototypeOf(actual),Object.prototype)
  for(const axis of ['x','y','z'])assert.ok(Math.abs(actual[axis]-expected[axis])<1e-9,axis)
}

test('travel and dive shift the local eye without translating the viewing direction',()=>{
  const s={x:70,y:-65,heading:0,depth:38}
  const eye={x:4,y:7,z:20},direction={x:0,y:0,z:-1}
  const anchor=pinView(s,eye,direction,0)
  Object.assign(s,{x:80,y:-25,depth:58})
  const local=pinnedView(anchor,s)
  check(local.eye,{x:-6,y:27,z:60})
  check(local.direction,direction)
  assert.equal(local.rise,0)
  s.heading=90
  const turned=pinnedView(anchor,s)
  check(turned.eye,{x:60,y:27,z:6})
  check(turned.direction,{x:-1,y:0,z:0})
})

test('pinned pose agrees with the scene through turns, travel and depth changes',()=>{
  const up=new Vector3(0,1,0)
  const start={x:103.5,y:940,depth:38,heading:359}
  const world={x:43,y:992,depth:19}
  const surfaceLine=2.3
  const locate=s=>new Vector3(world.x-s.x,s.depth+surfaceLine-world.depth,s.y-world.y)
    .applyAxisAngle(up,s.heading*Math.PI/180)
  const look=s=>new Vector3(3,-4,12).normalize().applyAxisAngle(up,s.heading*Math.PI/180)
  const eye=locate(start),direction=look(start)
  const anchor=pinView(start,eye,direction,83)
  // The renderer reuses both vectors after pinning.
  eye.set(0,0,0)
  direction.set(1,0,0)
  const original=structuredClone(anchor)
  for(const s of [start,{x:151,y:934,depth:15,heading:1},{x:-80,y:713,depth:125,heading:224.5},start]){
    const pose=pinnedView(anchor,s)
    check(pose.eye,locate(s))
    check(pose.direction,look(s))
    assert.equal(pose.rise,83)
    pose.eye.x=pose.direction.y=0
  }
  assert.deepEqual(anchor,original)
})
