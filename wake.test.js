import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {wakeTrail} from './wake.js'

function setup(){
  const scene=new Scene(),trail=wakeTrail(scene),mesh=scene.children[0]
  const {position,profile}=mesh.geometry.attributes
  function stern(){
    // The middle vertex has zero lateral offset, irrespective of ribbon width.
    const k=mesh.geometry.index.array[mesh.geometry.drawRange.count-1]-12
    return [position.getX(k),position.getZ(k)]
  }
  return {trail,mesh,position,profile,stern}
}
const pose=(time,heading=0)=>({time,x:100,y:300+time*8,speed:16,depth:0,heading,storm:.4})

test('past stern stays in chart space through a turn and repeated frozen draws',()=>{
  const {trail,mesh,stern,position}=setup()
  const initial=pose(0)
  trail.sample(initial)
  initial.x=500
  for(let i=1;i<=30;i++)trail.sample(pose(i,2*i))
  const s=pose(30,60)
  trail.draw(s,2,false)
  const [x,z]=stern()
  const aft=30*8+105*.39
  assert.ok(Math.abs(x-aft*Math.sin(Math.PI/3))<.0001)
  assert.ok(Math.abs(z-aft*Math.cos(Math.PI/3))<.0001)
  const before=position.array.slice()
  trail.sample(s)
  trail.draw(s,2,false)
  assert.deepEqual(position.array,before)
  const full=mesh.geometry.drawRange.count
  trail.draw(s,2,true)
  assert.ok(mesh.geometry.drawRange.count<full)
  assert.deepEqual(stern(),[x,z])
})

test('wake outlasts a dive, expires and never joins a new patrol',()=>{
  const {trail,mesh,stern}=setup()
  trail.sample(pose(0))
  for(let i=1;i<=40;i++){
    const s={...pose(i),depth:44}
    trail.sample(s)
    trail.draw(s,i)
    assert.equal(mesh.visible,i<38)
  }
  trail.sample(pose(41))
  trail.sample(pose(0))
  trail.draw(pose(0),1)
  assert.ok(Math.abs(stern()[1]-105*.39)<.001)
  trail.reset()
  assert.equal(mesh.visible,false)
  trail.draw({...pose(5),speed:0},2)
  assert.equal(mesh.visible,false)
})

test('bounded geometry under sustained high compression and no stretched discontinuities',()=>{
  const {trail,mesh,position,stern}=setup()
  for(let i=0;i<2000;i++)trail.sample({...pose(i),x:20*i})
  trail.draw({...pose(1999),x:20*1999},8)
  assert.ok(mesh.geometry.drawRange.count<=mesh.geometry.index.count)
  assert.ok(position.array.every(Number.isFinite))
  trail.sample(pose(2000))
  trail.draw(pose(2000),9)
  assert.ok(Math.abs(stern()[1]-105*.39)<.001)
})

test('underwater camera skips geometry while preserving the full trail on return',()=>{
  for(const eco of [false,true]){
    const view=setup(),reference=setup()
    for(const {trail} of [view,reference]){
      trail.sample(pose(0))
      trail.draw(pose(0),0,eco)
    }
    assert.ok(view.mesh.visible)
    const versions=()=>[view.position.version,view.profile.version]
    const before=versions()
    for(let i=1;i<=50;i++){
      const s={...pose(i,i*2),depth:i>40?14:1}
      for(const {trail} of [view,reference])trail.sample(s)
      reference.trail.draw(s,i,eco)
      view.trail.draw(s,i,eco,false)
      assert.equal(view.mesh.visible,false)
      assert.deepEqual(versions(),before)
    }
    // Look back from above while the boat is still below the surface.
    view.trail.draw({...pose(50,100),depth:14},50,eco,true)
    assert.ok(view.mesh.visible)
    const count=reference.mesh.geometry.drawRange.count
    assert.equal(view.mesh.geometry.drawRange.count,count)
    const vertices=Math.max(...reference.mesh.geometry.index.array.subarray(0,count))+1
    for(const key of ['position','profile']){
      const end=vertices*view[key].itemSize
      assert.deepEqual(view[key].array.subarray(0,end),reference[key].array.subarray(0,end))
    }
  }
})
