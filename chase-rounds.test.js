import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {chaseRounds} from './models/chase-rounds.js'
import {createCurrentTrail} from './current-trail.js'

test('the chase only draws the disclosed round and retires it on impact',()=>{
  const insert=new Group()
  let level
  const draw=chaseRounds(insert,(model,depth)=>{level=depth})
  const shot={type:'torpedo',visible:true,elapsed:1.5,depth:20}
  draw(null)
  draw({...shot,visible:false})
  assert.equal(insert.children.length,0)
  draw(shot)
  const [round]=insert.children
  assert.equal(round.children.length,2)
  assert.equal(level.value,20)
  const screw=round.getObjectByName('Torpedo Rotor')
  assert.equal(screw.rotation.z,-1.5*Math.PI)
  draw({...shot,elapsed:4,depth:8})
  assert.equal(level.value,8)
  assert.equal(Math.abs(screw.rotation.z),0)
  draw(shot)
  assert.equal(screw.rotation.z,-1.5*Math.PI)
  for(const end of [{...shot,impact:true},{...shot,visible:false},null]){
    draw(end)
    assert.equal(round.visible,false)
    draw(shot)
    assert.equal(round.visible,true)
    assert.equal(insert.children.length,1)
  }
})

test('both wings deploy after surfacing and rewind around fixed Blender pivots',()=>{
  const insert=new Group(),draw=chaseRounds(insert,()=>{})
  const shot={type:'vls',visible:true,breach:1.36}
  draw({...shot,elapsed:1})
  const [round]=insert.children
  const port=round.getObjectByName('Vertical Port'),starboard=round.getObjectByName('Vertical Starboard')
  const pivot=port.position.clone()
  for(const [elapsed,angle] of [[1,58],[1.51,58],[2.01,29],[2.51,0],[12,0],[1,58]]){
    draw({...shot,elapsed})
    assert.ok(Math.abs(port.rotation.y-angle*Math.PI/180)<1e-6)
    assert.ok(Math.abs(starboard.rotation.y+port.rotation.y)<1e-6)
    assert.ok(pivot.equals(port.position))
    const bounds=new Box3().setFromObject(round,true)
    assert.ok(Math.abs(bounds.min.z+3.65)<1e-4&&Math.abs(bounds.max.z-3.42)<1e-4)
    if(angle===0)assert.ok(bounds.max.x>1.4&&bounds.min.x< -1.4)
    if(angle===58)assert.ok(bounds.max.x<.7&&bounds.min.x>-.7)
  }
  draw({type:'torpedo',visible:true,elapsed:0,depth:25})
  assert.equal(round.visible,false)
  draw({...shot,elapsed:12})
  assert.equal(insert.children.length,2)
  assert.equal(insert.children[1].visible,false)
  for(const model of insert.children){
    let triangles=0
    for(const mesh of model.children){
      const g=mesh.geometry
      triangles+=g.index.count/3
      assert.ok(g.attributes.position.array.every(Number.isFinite))
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
    }
    assert.ok(triangles<4500)
  }
})

test('legacy departure can resume with its own model after a tracked wake',()=>{
  const insert=new Group(),trail=createCurrentTrail(insert)
  function counts(){
    let meshes=0,bubbles=0
    insert.traverseVisible(o=>{if(o.isMesh)meshes++;if(o.isPoints)bubbles++})
    return [meshes,bubbles]
  }
  trail(.3,1,1,false)
  assert.deepEqual(counts(),[0,1])
  trail(null,0)
  assert.deepEqual(counts(),[0,0])
  trail(.3,1,1)
  assert.deepEqual(counts(),[2,1])
})
