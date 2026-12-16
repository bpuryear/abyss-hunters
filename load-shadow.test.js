import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Vector3} from 'three'
import {navalRegister} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'

for(const [id,label,z,height] of [['tromp','Stores crane and drum pallet',-5,5],['suffren','Canot de servitude',.26,4.5],
  ['protecteur','Waist travelling stores',0,7]]){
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
      const expected=new Vector3(0,0,z).applyMatrix4(load.matrix)
      const axis=new Vector3(1,0,0).transformDirection(load.matrix)
      const pose=loadPose.value
      assert.ok(Math.hypot(pose.x-expected.x,pose.y-expected.z,pose.z-axis.x,pose.w-axis.z)<1e-6)
      distance=Math.max(distance,Math.hypot(pose.x-start.x,pose.y-start.y))
    }
    assert.ok(distance>2)
    assert.deepEqual(loadPose.value,start)
    detail(false)
    assert.equal(loadPatch.value.w,0)
    animate(6)
    assert.deepEqual(loadPose.value,start)
    detail(true)
    animate(6)
    assert.equal(loadPatch.value.w,strength)
    assert.notDeepEqual(loadPose.value,start)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  })
}
