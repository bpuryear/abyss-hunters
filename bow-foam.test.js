import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bowFoam,focusedBreaker} from './bow-foam.js'
import {vesselFor} from './regions.js'

test('only the scheduled 1987 Iowa joins the existing focused ship effect',()=>{
  const scheduled={region:2}
  const iowa=vesselFor(scheduled,'P6')
  assert.equal(focusedBreaker(iowa,1987),true)
  assert.equal(focusedBreaker(iowa,1943),false)
  assert.equal(focusedBreaker(vesselFor(scheduled,'P5'),1987),false)
  assert.equal(focusedBreaker(vesselFor({...scheduled,transit:'transit-perry'},'P5'),1987),true)
  assert.equal(focusedBreaker(undefined,1987),false)
})

function setup(){
  const scene=new T.Scene()
  const uniforms={
    t:{value:12},storm:{value:.4},water:{value:54},
    front:{value:new T.Vector2(100,1)},seaFrame:{value:new T.Vector4(300,-50,.6,.8)},
    noiseField:{value:new T.Texture()}
  }
  const foam=bowFoam(scene,uniforms)
  return {scene,foam,uniforms}
}

function hull(x,yaw){
  const model=new T.Group()
  model.position.set(x,54.3,360)
  model.rotation.set(.03,yaw,-.06,'YXZ')
  return model
}

test('bow spray stays lazy at rest and clears on a stop or camera cut',()=>{
  const {scene,foam}=setup()
  const ship=hull(128,.8)
  foam.begin()
  foam.show(ship,148,22,0)
  assert.equal(scene.children.length,0)
  foam.begin()
  foam.show(ship,148,22,12)
  const [spray]=scene.children
  assert.ok(spray.visible)
  foam.begin()
  assert.equal(spray.visible,false)
  foam.show(ship,148,22,0)
  assert.equal(spray.visible,false)
  foam.begin()
  foam.show(ship,148,22,8)
  assert.ok(spray.visible)
  foam.begin()
  assert.equal(spray.visible,false)
})

test('switching between liner and tug reuses a single transparent batch and leaves both hulls untouched',()=>{
  const {scene,foam,uniforms}=setup()
  const liner=hull(140,2),tug=hull(-450,-1.4)
  const pose=m=>[...m.position,...m.rotation.toArray(),...m.scale,m.visible,m.children.length]
  const before=[liner,tug].map(pose)
  let spray,geometry,material
  for(let i=0;i<40;i++){
    uniforms.t.value+=.25
    foam.begin()
    const ship=i%2?tug:liner
    const [length,beam,speed]=i%2?[42,11,6]:[148,22,15]
    foam.show(ship,length,beam,speed)
    assert.equal(scene.children.length,1)
    spray??=scene.children[0]
    geometry??=spray.geometry
    material??=spray.material
    assert.equal(scene.children[0],spray)
    assert.ok(spray.visible)
    assert.equal(spray.geometry,geometry)
    assert.equal(spray.material,material)
    assert.equal(spray.position.x,ship.position.x)
    assert.equal(spray.position.z,ship.position.z)
    assert.equal(spray.rotation.y,ship.rotation.y)
    assert.deepEqual(material.uniforms.vessel.value.toArray(),[length,beam,Math.min(1,speed/12)])
  }
  assert.deepEqual([liner,tug].map(pose),before)
  assert.ok(material.transparent&&material.depthTest&&!material.depthWrite)
  if(material.side===T.DoubleSide)assert.ok(material.forceSinglePass)
  for(const key of ['water','t','storm','seaFrame','front','noiseField']){
    assert.equal(material.uniforms[key],uniforms[key],key)
  }
})

test('bow foam has finite buffers and fewer than 4000 triangles including instances',()=>{
  const {scene,foam}=setup()
  for(const [length,beam,speed] of [[148,22,12],[42,11,6]]){
    foam.begin()
    foam.show(hull(100,.2),length,beam,speed)
    const [spray]=scene.children
    const g=spray.geometry,n=g.attributes.position.count
    for(const [key,attr] of Object.entries(g.attributes)){
      assert.equal(attr.count,n,key)
      assert.ok(attr.array.every(Number.isFinite),key)
    }
    if(g.index)assert.ok(g.index.array.every(i=>i>=0&&i<n))
    const corners=g.index?.count??n
    const copies=spray.isInstancedMesh?spray.count:g.instanceCount??1
    assert.equal(corners%3,0)
    const triangles=corners/3*copies
    assert.ok(triangles>0&&triangles<4000,String(triangles))
  }
})
