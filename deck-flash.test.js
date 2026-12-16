import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {deckFlash} from './models/deck-flash.js'

const points=Array.from({length:9},(_,i)=>[i,1,-i])
const activeData=mesh=>mesh.instanceMatrix.array.slice(0,mesh.count*16)

test('nine points share one depth-tested batch and replay the same frame after a seek',()=>{
  const scene=new T.Scene(),model=new T.Group(),show=deckFlash(scene)
  show(model,points,.1)
  assert.equal(scene.children.length,1)
  const [mesh]=scene.children
  assert.ok(mesh.isInstancedMesh && mesh.visible)
  assert.equal(mesh.frustumCulled,false)
  assert.equal(mesh.material.depthTest,true)
  assert.equal(mesh.material.depthWrite,false)
  assert.ok(mesh.count>=points.length && mesh.count<=mesh.instanceMatrix.count)
  const frame=activeData(mesh)
  assert.ok(frame.every(Number.isFinite))
  show(model,points,1)
  assert.notDeepEqual(activeData(mesh),frame)
  show(model,points,.1)
  assert.ok(mesh.visible)
  assert.deepEqual(activeData(mesh),frame)
})

test('repeated bursts reuse buffers and hide surplus batches on cuts and expiry',()=>{
  const scene=new T.Scene(),model=new T.Group(),show=deckFlash(scene)
  const many=Array.from({length:72},(_,i)=>[i,0,0])
  const visible=()=>scene.children.filter(mesh=>mesh.visible)
  show(model,many,.1)
  const pool=visible()
  assert.ok(pool.length>1)
  const buffers=pool.map(mesh=>mesh.instanceMatrix.array)
  for(let i=0;i<10;i++){
    show(model,points,.1)
    assert.equal(visible().length,1)
    for(const args of [[null,points,.1],[model,[],.1],[model,points,-1],[model,points,3]]){
      show(...args)
      assert.equal(visible().length,0)
      show(model,many,.1)
      assert.equal(scene.children.length,pool.length)
      pool.forEach((mesh,j)=>{
        assert.ok(scene.children.includes(mesh))
        assert.equal(mesh.instanceMatrix.array,buffers[j])
        assert.ok(mesh.visible && mesh.count>0 && mesh.count<=mesh.instanceMatrix.count)
      })
    }
  }
})
