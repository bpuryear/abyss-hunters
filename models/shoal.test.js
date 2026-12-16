import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shoal} from './shoal.js'

function orbit(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
  camera.position.set(85,10,-58)
  camera.lookAt(0,0,0)
  const update=shoal(scene)
  const batches=scene.children
  const positions=()=>batches.flatMap(fish=>Array.from({length:fish.count},(_,i)=>{
    const p=new T.Vector3().fromArray(fish.instanceMatrix.array,16*i+12)
    p.opacity=fish.instanceColor.array[3*i+1]
    return p
  }))
  function view(t=0,x=0,y=0,heading=0,water=65,bottom=200,hullY=0){
    update(x,y,heading,water,camera,t,{elevation:()=>-bottom},[],1,hullY)
    return positions()
  }
  return {camera,batches,positions,view,update}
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

test('shoals share one population budget, with clear space around eye, hull, surface and bed',()=>{
  const {batches,view,update,camera}=orbit()
  assert.equal(batches.length,2)
  for(const fish of batches){
    assert.ok(fish.isInstancedMesh)
    assert.ok(fish.geometry.index.count<=350*3)
    assert.equal(fish.instanceMatrix.count,240)
  }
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
  for(const fish of batches)assert.equal(fish.visible,false)
})

test('a school straddling a shoreline keeps only members over water',()=>{
  const {camera,positions:read,update,view}=orbit()
  const positions=view()
  assert.ok(positions.some(p=>p.x>=57)&&positions.some(p=>p.x<57))
  for(const land of [20,null,-4]){
    const bed={elevation:x=>x<57?-120:land}
    update(0,0,0,65,camera,0,bed,[],1)
    assert.deepEqual(read(),positions.filter(p=>p.x<57))
  }
})

test('a small translation in a crowded wide view retains fully visible fish',()=>{
  const {camera,view}=orbit()
  camera.aspect=2.4
  camera.updateProjectionMatrix()
  const before=view(297.3,8126.2,2279.3,0,50,120)
  const visible=before.filter(p=>{
    const ndc=p.clone().project(camera)
    return p.opacity>.99&&Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9
  })
  assert.ok(visible.length)
  const after=view(297.3,8126.4,2279.3,0,50,120)
  for(const p of visible){
    p.x-=.2
    assert.ok(after.some(q=>q.distanceTo(p)<.001),'lost a fully visible fish')
  }
  assert.ok(after.length>120)
})

test('changing display size moves fish between batches without changing stroke, pose or visibility',()=>{
  const {camera,batches:[far,near],view}=orbit()
  function sample(h){
    camera.setViewOffset(1.6*h,h,0,0,1.6*h,h)
    const all=view()
    assert.ok(all.length<=240)
    const keys=[]
    for(const mesh of [far,near]){
      assert.equal(mesh.visible,mesh.count>0)
      for(let i=0;i<mesh.count;i++){
        const matrix=new T.Matrix4()
        mesh.getMatrixAt(i,matrix)
        const point=new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(camera.matrixWorldInverse)
        const length=.306*h*camera.projectionMatrix.elements[5]/(-2*point.z)
        assert.equal(length>16,mesh===near)
        keys.push([...matrix.elements,...mesh.instanceColor.array.slice(i*3,i*3+3)])
      }
    }
    return keys.sort()
  }
  const low=sample(360),n=near.count
  assert.deepEqual(sample(2160),low)
  assert.ok(near.count>n)
  assert.deepEqual(sample(360),low)
})

test('distant herring keeps the original fork, fins and stroke vertices within 48 triangles',()=>{
  const {batches:[far,near]}=orbit()
  const g=far.geometry
  const body=near.geometry.attributes
  assert.ok(g.attributes.position.count<=30)
  for(let i=0;i<g.attributes.position.count;i++){
    const match=Array.from({length:body.position.count},(_,j)=>j)
      .some(j=>body.position.getZ(j)===g.attributes.position.getZ(i)
        &&['color','normal'].every(name=>new T.Vector3().fromBufferAttribute(body[name],j)
          .equals(new T.Vector3().fromBufferAttribute(g.attributes[name],i))))
    assert.ok(match,'fork, pigment or normals no longer match the Blender bake')
  }
  assert.ok(g.index.count<=48*3)
  const points=Array.from(g.index.array,i=>new T.Vector3().fromBufferAttribute(g.attributes.position,i))
  const bounds=new T.Box3().setFromPoints(points)
  assert.ok(bounds.min.z<-.15&&bounds.max.z>.14&&bounds.max.y>.04&&bounds.min.y<-.03)
  for(const sign of [-1,1])assert.ok(points.some(p=>p.z>.14&&sign*p.y>.025))
  for(let i=0;i<points.length;i+=3)assert.ok(new T.Triangle(...points.slice(i,i+3)).getArea()>1e-7)
})

test('transparent shoals draw distant centres first across both batches regardless of size',()=>{
  const {view,camera,batches}=orbit()
  let mixed=0
  for(let i=0;i<600;i++){
    const positions=view(i/10,i*2.2,i*.3)
    if(batches.every(mesh=>mesh.count))mixed++
    let previous=Infinity
    for(const p of positions){
      const depth=-p.applyMatrix4(camera.matrixWorldInverse).z
      assert.ok(depth<=previous+.00001,'out of order on frame '+i)
      previous=depth
    }
  }
  assert.ok(mixed>200)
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
