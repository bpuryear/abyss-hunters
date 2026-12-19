import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {gannets} from './gannets.js'
import {seabirdTracks} from './seabird-tracks.js'

const up=new T.Vector3(0,1,0),water=14

function patrol(waterline){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
  const update=gannets(scene,new T.Vector3(-8,10,-5),waterline)
  const [near,far]=scene.children
  function view({t=0,heading=0,height=900,altitude=18,bed}={}){
    camera.position.set(9,water+altitude,5).applyAxisAngle(up,heading)
    camera.lookAt(new T.Vector3(-60,water+22,0).applyAxisAngle(up,heading))
    update(0,0,heading,water,camera,t,height,.2,bed)
    return scene.children.flatMap(mesh=>{
      assert.equal(mesh.visible,mesh.count>0)
      return Array.from({length:mesh.count},(_,i)=>{
        const matrix=new T.Matrix4(),beat=new T.Color()
        mesh.getMatrixAt(i,matrix)
        mesh.getColorAt(i,beat)
        return {matrix,beat}
      })
    })
  }
  return {view,near,far,update,camera}
}

test('both gannet levels retain the same wingspan, bill and tail across a resolution change',()=>{
  const {near,far,view}=patrol()
  for(const mesh of [near,far]){
    assert.ok(mesh.isInstancedMesh)
    const g=mesh.geometry
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    assert.ok(Math.abs(max.x-.93)<.02&&Math.abs(min.x+.93)<.02)
    assert.ok(Math.abs(max.z-.47)<.02&&Math.abs(min.z+.45)<.02)
    assert.ok(max.y-min.y>.17&&max.y-min.y<.22)
  }
  assert.ok(far.geometry.index.count<near.geometry.index.count/10)
  const detailed=view({height:1800})
  assert.ok(detailed.length>0&&near.count===detailed.length)
  assert.deepEqual(view({height:450}),detailed)
  assert.equal(far.count,detailed.length)
})

test('gannet bills follow flight in chart space through a turn and paused replay',()=>{
  const {view}=patrol()
  const tracks=[]
  seabirdTracks(0,0,0,(x,y,h,yaw,pitch)=>{
    const direction=new T.Vector3(Math.sin(yaw),0,-Math.cos(yaw)).multiplyScalar(Math.cos(pitch))
    direction.y=Math.sin(pitch)
    tracks.push({position:new T.Vector3(x,water+h,-y),direction})
  })
  const start=view()
  assert.ok(start.length>0)
  for(const heading of [0,1.2]){
    const birds=view({heading})
    assert.equal(birds.length,start.length)
    for(const {matrix} of birds){
      const position=new T.Vector3().setFromMatrixPosition(matrix).applyAxisAngle(up,-heading)
      const bill=new T.Vector3(0,0,1).transformDirection(matrix).applyAxisAngle(up,-heading)
      const track=tracks.find(b=>position.distanceTo(b.position)<1e-4)
      assert.ok(track&&bill.distanceTo(track.direction)<1e-5)
    }
  }
  const next=view({t:.04})
  assert.equal(next.length,start.length)
  assert.ok(next.some(({beat},i)=>beat.r!==start[i].beat.r||beat.g!==start[i].beat.g))
  assert.deepEqual(view(),start)
  assert.deepEqual(view(),start)
})

test('surface, high camera, terrain and frustum gates clear stale gannet instances',()=>{
  const {view,near,far,update,camera}=patrol()
  for(const options of [{altitude:-1},{altitude:151},{bed:{elevation:()=>40}}]){
    view()
    assert.ok(near.count&&far.count)
    assert.deepEqual(view(options),[])
  }
  view()
  camera.lookAt(9,water+18,-100)
  update(0,0,0,water,camera,0,900,.2)
  assert.ok(!near.visible&&!far.visible)
  view()
  update.hide()
  assert.ok(!near.visible&&!far.visible&&!near.count&&!far.count)
})

test('only occupied waterline slots mask birds over ship decks',()=>{
  const hull=new T.Vector4()
  const count={value:0}
  const {view}=patrol({hullCount:count,hulls:{value:[hull]},wakeProfile:{value:[new T.Vector3(12,0,0)]}})
  const start=view(),p=new T.Vector3().setFromMatrixPosition(start[0].matrix)
  hull.set(p.x+45,p.z,Math.PI/2,60)
  count.value=1
  assert.ok(view().length<start.length)
  count.value=0
  assert.deepEqual(view(),start)
})
