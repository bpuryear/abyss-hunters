import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shoal} from './shoal.js'

function orbit(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
  camera.position.set(85,10,-58)
  camera.lookAt(0,0,0)
  const update=shoal(scene)
  const [fish]=scene.children
  function view(t=0,x=0,y=0,heading=0,water=65,bottom=200){
    update(x,y,heading,water,camera,t,{elevation:()=>-bottom},[],1)
    return Array.from({length:fish.count},(_,i)=>new T.Vector3().fromArray(fish.instanceMatrix.array,16*i+12))
  }
  return {camera,fish,view,update}
}

test('shoals swim in chart coordinates and replay the same frozen pose',()=>{
  const {camera,view}=orbit()
  const start=view()
  assert.ok(start.length>0)
  const swim=view(.1)
  assert.ok(swim.some(p=>start.some(q=>p.distanceTo(q)>.01&&p.distanceTo(q)<.12)))
  assert.deepEqual(view(),start)
  const up=new T.Vector3(0,1,0)
  camera.position.applyAxisAngle(up,.8)
  camera.lookAt(0,0,0)
  const turned=view(0,0,0,.8)
  for(const p of start)assert.ok(turned.some(q=>p.clone().applyAxisAngle(up,.8).distanceTo(q)<.0001))
})

test('shoals use one bounded draw, with clear space around eye, hull, surface and bed',()=>{
  const {fish,view,update,camera}=orbit()
  assert.ok(fish.isInstancedMesh)
  assert.ok(fish.geometry.index.count<=350*3)
  assert.ok(fish.instanceMatrix.count<=120)
  for(let i=0;i<60;i++){
    for(const p of view(i,i*10,0,0,65,76)){
      assert.ok(p.distanceTo(camera.position)>2&&p.distanceTo(camera.position)<52)
      assert.ok(p.y<65-7&&p.y>65-76+4)
      assert.ok(Math.hypot(p.x,p.y,Math.max(0,Math.abs(p.z)-52))>10)
    }
  }
  assert.equal(view(0,0,0,0,65,6).length,0)
  assert.equal(view(0,0,0,0,8).length,0)
  view()
  update.hide()
  assert.equal(fish.visible,false)
})
