import {weatherHull} from './weathering.js'
import {ShaderLib,Vector3} from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister} from './naval-register.js'
import {navalModel} from './models/naval.js'
import sites from './models/anchors.json' with {type:'json'}
import outfit from './models/outfit.json' with {type:'json'}

test('Exterior fittings follow the art clock, cull together and release with the hull',()=>{
  let lights=0,mounts=0
  for(const unit of navalRegister){
    const root=navalModel(unit)
    const group=root.getObjectByName('Deck lighting')
    const {animate,detail}=root.userData
    const site=sites[unit.model]
    assert.equal(!!group,unit.kind==='ship',unit.model)
    let releases=0
    if(group){
      lights++
      const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
      assert.deepEqual(head.position.toArray(),site.lamp)
      assert.equal(!!pod,!!site.mount)
      const meshes=[]
      group.traverse(o=>{
        if(!o.isMesh)return
        meshes.push(o)
        o.geometry.addEventListener('dispose',()=>releases++)
        o.material.addEventListener('dispose',()=>releases++)
      })
      assert.equal(meshes.length,2)
      assert.equal(meshes[0].geometry.index.count/3,outfit[site.lightMesh??'lamp'].triangles+
        (pod?outfit[site.coverMesh??'pod'].triangles+outfit.plinth.triangles:0))
      assert.equal(meshes[1].geometry.index.count/3,34)
      const pose=()=>[head.rotation.y,pod?.rotation.y]
      const rest=pose()
      animate(3)
      assert.notEqual(head.rotation.y,rest[0])
      if(pod){
        mounts++
        const [x,y,z]=site.mount
        assert.deepEqual(pod.position.toArray(),[x,y+.46,z])
        assert.deepEqual(group.getObjectByName('plinth').position.toArray(),site.mount)
        assert.notEqual(pod.rotation.y,rest[1])
        animate(3,{turn:1})
        const right=pose()
        animate(3,{turn:4})
        assert.deepEqual(pose(),right)
        animate(3,{turn:-1})
        assert.ok(pod.rotation.y<right[1])
        assert.equal(head.rotation.y,right[0])
      }
      const frozen=pose()
      detail(false)
      assert.equal(group.visible,false)
      animate(12,{turn:0})
      assert.deepEqual(pose(),frozen)
      detail(true)
      assert.equal(group.visible,true)
      animate(12)
      assert.deepEqual(pose(),rest)
      animate(1)
      animate(0,{turn:NaN})
      assert.deepEqual(pose(),rest)
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
    assert.equal(releases,group?4:0)
  }
  assert.deepEqual([lights,mounts],[89,48])
})


test('Hull condition drives glass, shaft and deck poses through LOD and rewind',()=>{
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=weatherHull(navalModel(unit))
    const {animate,setDamage,detail}=root.userData
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
    const shaft=head.children.find(o=>o.isMesh)
    const level=shaft.material.uniforms.lampPower
    const shader={...ShaderLib.standard,uniforms:{}}
    group.children[0].material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.lampPower,level)
    const angles=()=>[head.rotation.y,pod?.rotation.y??0]
    animate(4,{turn:1})
    const full=angles()
    detail(false)
    setDamage(2)
    detail(true)
    animate(4,{turn:1})
    const off=angles()
    assert.equal(shaft.visible,false)
    assert.equal(level.value,0)
    animate(9,{turn:-1})
    assert.deepEqual(angles(),off)
    setDamage(1)
    animate(4,{turn:1})
    assert.equal(shaft.visible,true)
    assert.equal(level.value,.24)
    angles().forEach((v,i)=>assert.ok(Math.abs(v-off[i]-.24*(full[i]-off[i]))<1e-10))
    setDamage(0)
    animate(4,{turn:1})
    assert.deepEqual(angles(),full)
    assert.equal(level.value,1)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
})

test('deck light spill follows the lens on the correct receiver through power changes and zoom',()=>{
  const lights=new Set(),covers=new Set()
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=weatherHull(navalModel(unit))
    const {animate,setDamage,detail}=root.userData
    const site=sites[unit.model]
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp')
    const shaft=head.children.find(o=>o.isMesh)
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {lampSite,lampSweep,lampPower}=shader.uniforms
    assert.deepEqual(lampSite.value.toArray(),site.lamp)
    assert.equal(lampPower,shaft.material.uniforms.lampPower)
    assert.match(shader.fragmentShader,/lampPower\*glow/)
    if(['tromp','suffren'].includes(unit.model))assert.ok(shader.uniforms.loadPose)
    lights.add(site.lightMesh??'lamp')
    if(site.mount)covers.add(site.coverMesh??'pod')
    for(const t of [1,5,9,12,1]){
      animate(t)
      const axis=new Vector3(0,0,-1).applyQuaternion(head.quaternion)
      assert.ok(Math.hypot(lampSweep.value.x-axis.x,lampSweep.value.y-axis.z)<1e-6)
    }
    detail(false)
    setDamage(2)
    animate(6)
    assert.equal(lampSweep.value.z,0)
    assert.equal(lampPower.value,0)
    detail(true)
    animate(6)
    assert.equal(lampSweep.value.z,1)
    assert.equal(lampPower.value,0)
    setDamage(1)
    assert.equal(lampPower.value,.24)
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
  assert.deepEqual(lights,new Set(['brass_lamp','hood_lamp','box_lamp','lamp']))
  assert.deepEqual(covers,new Set(['canvas_pod','enamel','pod','maple']))
})

test('Lamp pose is independent of the cover and returns to its loop on every surface ship',()=>{
  for(const unit of navalRegister.filter(v=>v.kind==='ship')){
    const root=navalModel(unit)
    const {animate,setDeckDamage,detail}=root.userData
    const group=root.getObjectByName('Deck lighting')
    const head=group.getObjectByName('lamp'),pod=group.getObjectByName('pod')
    const shader={...ShaderLib.standard,uniforms:{}}
    root.children[0].material.onBeforeCompile(shader)
    const {deckBase,lampSweep}=shader.uniforms
    const base=sites[unit.model].mount
    assert.deepEqual(deckBase.value.toArray(),base?[...base,1]:[0,0,0,0])
    const pose=()=>[head.rotation.y,pod?.rotation.y]
    animate(3)
    const clock=pose()
    animate(3,{lampTurn:1})
    const right=pose()
    assert.equal(right[1],clock[1])
    animate(8,{lampTurn:3,turn:-1})
    assert.equal(head.rotation.y,right[0])
    animate(3,{lampTurn:-1})
    assert.ok(head.rotation.y<right[0])
    const left=pose()
    const axis=new Vector3(0,0,-1).applyQuaternion(head.quaternion)
    assert.ok(Math.hypot(lampSweep.value.x-axis.x,lampSweep.value.y-axis.z)<1e-6)
    detail(false)
    animate(7,{lampTurn:0})
    assert.deepEqual(pose(),left)
    detail(true)
    setDeckDamage(2)
    animate(3,{lampTurn:1})
    const off=pose()
    animate(3,{lampTurn:-1})
    assert.deepEqual(pose(),off)
    setDeckDamage(1)
    animate(3,{lampTurn:1})
    assert.ok(Math.abs(head.rotation.y-off[0]-.24*(right[0]-off[0]))<1e-10)
    setDeckDamage(0)
    for(const value of [NaN,Infinity,undefined,null]){
      animate(3,{lampTurn:value})
      assert.deepEqual(pose(),clock)
    }
    root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  }
})
