import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Vector3} from 'three'
import {navalRegister} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'

for(const [id,label,z,height,x=0] of [['tromp','Stores crane and drum pallet',-5,5],['suffren','Canot de servitude',.26,4.5],
  ['protecteur','Waist travelling stores',0,7],['agosta','Sail loft trolley',0,2.035],
  ['redoutable','Quayside stores derrick',0,3.25,2.71]]){
  test(id+' keeps the contact patch beneath the load through orbit, skips and restoration',()=>{
    const root=weatherHull(navalModel(navalRegister.find(unit=>unit.model===id)))
    skySheen(root)
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {loadPose,loadPatch}=shader.uniforms
    const {animate,detail}=root.userData
    const load=root.getObjectByName(label)
    const strength=loadPatch.value.w
    assert.equal(loadPatch.value.x,height)
    assert.ok(strength>0)
    let distance=0
    const start=loadPose.value.clone()
    root.rotation.set(.22,-1.82,.09)
    for(const time of [0,.25,3,6,11.99,3006,2,0]){
      animate(time)
      root.updateMatrixWorld()
      const expected=new Vector3(x,0,z).applyMatrix4(load.matrix)
      const axis=new Vector3(1,0,0).transformDirection(load.matrix)
      const pose=loadPose.value
      assert.ok(Math.hypot(pose.x-expected.x,pose.y-expected.z,pose.z-axis.x,pose.w-axis.z)<1e-6)
      distance=Math.max(distance,Math.hypot(pose.x-start.x,pose.y-start.y))
    }
    assert.ok(distance>2)
    assert.deepEqual(loadPose.value,start)
    detail(false)
    assert.equal(loadPatch.value.w,0)
    animate(id==='agosta'?3:6)
    assert.deepEqual(loadPose.value,start)
    detail(true)
    animate(id==='agosta'?3:6)
    assert.equal(loadPatch.value.w,strength)
    assert.notDeepEqual(loadPose.value,start)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}

test('Agosta keeps both rollers in step with the trolley and hides the whole unit together',()=>{
  const root=navalModel(navalRegister.find(v=>v.model==='agosta'))
  const deck=root.children.find(o=>o.userData.fitting)
  const bones=deck.skeleton.bones
  const cart=bones.find(b=>b.name==='Sail loft trolley')
  const rollers=bones.filter(b=>b.name.startsWith('Quay roller'))
  assert.equal(rollers.length,2)
  const offsets=rollers.map(w=>w.position.clone().sub(cart.position))
  const start=cart.position.z
  const axle=new Vector3(1,0,0)
  for(let frame=0;frame<=288;frame++){
    root.userData.animate(frame/24)
    const angle=(cart.position.z-start)/.17
    for(const [i,w] of rollers.entries()){
      assert.ok(w.position.clone().sub(cart.position).distanceTo(offsets[i])<1e-5)
      assert.ok(w.quaternion.angleTo(w.quaternion.clone().setFromAxisAngle(axle,angle))<1e-5)
    }
  }
  root.userData.detail(false)
  assert.equal(deck.geometry.drawRange.count,0)
  assert.equal(deck.visible,false)
  root.userData.detail(true)
  assert.equal(deck.geometry.drawRange.count,deck.geometry.index.count)
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
})
