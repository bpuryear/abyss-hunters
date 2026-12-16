import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {pod} from './pod.js'

function patrol(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
  camera.position.set(85,10,-58)
  camera.lookAt(0,0,0)
  const sunPosition=new T.Vector3(-6.4,12,4.8)
  const update=pod(scene,sunPosition)
  const [mesh]=scene.children
  assert.equal(mesh.material.uniforms.sunPosition.value,sunPosition)
  function view(t=20,x=0,y=0,heading=0,water=50,bottom=200,hullY=0){
    update(x,y,heading,water,camera,t,{elevation:()=>-bottom},[],1,hullY)
    return Array.from({length:mesh.count},(_,i)=>new T.Vector3().fromArray(mesh.instanceMatrix.array,16*i+12))
  }
  return {mesh,camera,view,update}
}

test('patrol dolphin animation is periodic and stable in chart space',()=>{
  const {mesh,camera,view}=patrol()
  const start=view()
  assert.ok(start.length>0)
  const first=mesh.instanceColor.array.slice(0,3*mesh.count)
  const next=view(20.1)
  assert.ok(next.some(p=>start.some(q=>p.distanceTo(q)>.18&&p.distanceTo(q)<.39)))
  assert.notDeepEqual(first,mesh.instanceColor.array.slice(0,3*mesh.count))
  assert.deepEqual(view(),start)
  assert.deepEqual(first,mesh.instanceColor.array.slice(0,3*mesh.count))
  const up=new T.Vector3(0,1,0)
  camera.position.applyAxisAngle(up,.65)
  camera.lookAt(0,0,0)
  const turned=view(20,0,0,.65)
  for(const p of start)assert.ok(turned.some(q=>q.clone().applyAxisAngle(up,-.65).distanceTo(p)<.0001))
})
test('one bounded pod draw respects camera, hull, surface and bed',()=>{
  const {mesh,camera,view,update}=patrol()
  assert.ok(mesh.isInstancedMesh&&mesh.geometry.index.count<6000*3)
  const {waveA,waveB,position}=mesh.geometry.attributes
  for(const wave of [waveA,waveB]){
    assert.equal(wave.count,position.count)
    assert.ok(wave.array.some(n=>Math.abs(n)>30))
  }
  let observed=0
  for(let t=0;t<=360;t+=2){
    const animals=view(t,t*5,t*2,.03*t,49,65)
    assert.ok(animals.length<=12)
    for(const p of animals){
      observed++
      assert.ok(p.distanceTo(camera.position)>2&&p.distanceTo(camera.position)<90)
      assert.ok(p.y<46&&p.y>49-65+4)
      assert.ok(Math.hypot(p.x,p.y,Math.max(0,Math.abs(p.z)-52))>11)
    }
  }
  assert.ok(observed>50)
  assert.equal(view(20,0,0,0,50,6).length,0)
  assert.equal(view(20,0,0,0,8).length,0)
  assert.equal(view(20,0,0,0,191).length,0)
  view()
  update.hide()
  assert.equal(mesh.visible,false)
})

test('pod clearance follows the displayed hull height',()=>{
  const {camera,view}=patrol()
  camera.position.set(22,10,-18)
  camera.lookAt(0,5,0)
  let observed=0
  for(const hullY of [-5,5]){
    for(let i=0;i<300;i++){
      for(const p of view(i,i*12,i*7,.03*i,45,100,hullY)){
        observed++
        assert.ok(Math.hypot(p.x,p.y-hullY,Math.max(0,Math.abs(p.z)-52))>11)
      }
    }
  }
  assert.ok(observed>100)
})
