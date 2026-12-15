import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {departureFilm} from './departure-film.js'

const fields=['x','y','z','up','back','lookY','lookZ']
const frame=t=>departureFilm(t,42.5,38,0)

test('departure artwork holds its exact pose while the event clock is paused',()=>{
  assert.deepEqual(frame(-.01),frame(0))
  for(const t of [0,1.375,4,6.25]){
    const paused=frame(t)
    for(let i=0;i<60;i++)assert.deepEqual(frame(t),paused)
    assert.notDeepEqual(frame(t+1/60),paused)
    assert.deepEqual(frame(t),paused)
  }
})

test('camera and artwork move continuously through and beyond the fourth second',()=>{
  const h=.0001
  const left=frame(4-h),mid=frame(4),right=frame(4+h)
  for(const field of fields){
    const before=mid[field]-left[field],after=right[field]-mid[field]
    assert.ok(Math.max(Math.abs(before),Math.abs(after))<.002,field+' jumped')
    assert.ok(Math.abs(before-after)/h<.01,field+' velocity changed abruptly')
  }
  let prior=frame(0)
  for(let i=1;i<=12*60;i++){
    const next=frame(i/60)
    for(const field of fields)
      assert.ok(Math.abs(next[field]-prior[field])<.4,field+' jumped at frame '+i)
    prior=next
  }
  assert.notDeepEqual(frame(4),frame(8))
})

test('underwater camera keeps the visible artwork framed across shallow depths and hull sizes',()=>{
  // Reproduce the central view in ocean.js before any sidebar offset.
  const camera=new PerspectiveCamera(46,16/9,.25,6000)
  const point=new Vector3()
  for(const depth of [0,.5,2,5.99,6,16,38,220]){
    for(const [length,lift] of [[32,-1],[42.5,0],[56,2]]){
      for(let i=0;i<=120;i++){
        const pose=departureFilm(i/10,length,depth,lift)
        for(const key of fields)assert.ok(Number.isFinite(pose[key]),key)
        camera.position.set(pose.x,pose.y+pose.up,pose.z+pose.back)
        assert.ok(camera.position.y<depth&&pose.lookY<depth&&pose.y<depth)
        camera.lookAt(0,pose.lookY,pose.lookZ)
        camera.updateMatrixWorld()
        point.set(0,pose.y,pose.z).project(camera)
        for(const axis of ['x','y','z'])assert.ok(Math.abs(point[axis])<1,axis)
      }
    }
  }
})
