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
      assert.equal(meshes[0].geometry.index.count/3,outfit.lamp.triangles+
        (pod?outfit.pod.triangles+outfit.plinth.triangles:0))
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
  assert.deepEqual([lights,mounts],[71,36])
})
