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
  function view(t=0,x=0,y=0,heading=0,water=65,bottom=200,hullY=0){
    update(x,y,heading,water,camera,t,{elevation:()=>-bottom},[],1,hullY)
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
  assert.equal(fish.instanceMatrix.count,240)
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

test('a school straddling a shoreline keeps only members over water',()=>{
  const {camera,fish,update,view}=orbit()
  const positions=view()
  assert.ok(positions.some(p=>p.x>=57)&&positions.some(p=>p.x<57))
  for(const land of [20,null,-4]){
    const bed={elevation:x=>x<57?-120:land}
    update(0,0,0,65,camera,0,bed,[],1)
    assert.equal(fish.count,positions.filter(p=>p.x<57).length)
    for(let i=0;i<fish.count;i++)assert.ok(fish.instanceMatrix.array[16*i+12]<57)
  }
})

test('a small translation in a crowded wide view retains fully visible fish',()=>{
  const {camera,fish,view}=orbit()
  camera.aspect=2.4
  camera.updateProjectionMatrix()
  const before=view(297.3,8126.2,2279.3,0,50,120)
  const visible=before.filter((p,i)=>{
    const ndc=p.clone().project(camera)
    return fish.instanceColor.array[3*i+1]>.99&&Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9
  })
  assert.ok(visible.length)
  const after=view(297.3,8126.4,2279.3,0,50,120)
  for(const p of visible){
    p.x-=.2
    assert.ok(after.some(q=>q.distanceTo(p)<.001),'lost a fully visible fish')
  }
  assert.ok(after.length>120)
})

test('shoal clearance follows the displayed hull height',()=>{
  const {camera,view}=orbit()
  camera.position.set(22,10,-18)
  camera.lookAt(0,5,0)
  let observed=0
  for(const hullY of [-5,5]){
    for(let i=0;i<300;i++){
      for(const p of view(i,i*12,i*7,.03*i,45,100,hullY)){
        observed++
        assert.ok(Math.hypot(p.x,p.y-hullY,Math.max(0,Math.abs(p.z)-52))>10)
      }
    }
  }
  assert.ok(observed>100)
})
