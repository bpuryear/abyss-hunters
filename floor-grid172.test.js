import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {floorMesh} from './floor-mesh.js'
import {regionalBed} from './regional-bed.js'
import {floorAt} from './seabed.js'

test('Rendered slopes follow regional cell boundaries across camera shifts and chart changes',()=>{
  const scene=new T.Scene(),draw=floorMesh(scene,{},'')
  const [mesh]=scene.children,ray=new T.Raycaster()
  function sample(s,eye,heading,bed){
    const water=s.depth+2.3
    draw(s,eye,heading,water,bed)
    assert.ok(mesh.visible)
    mesh.updateMatrixWorld()
    for(const d of bed?[-42,-35,-4,0,4,35,42]:[-40,-32,-8,0,8,32,40]){
      const x=s.x+Math.sin(heading)*d,y=s.y+Math.cos(heading)*d
      ray.set(new T.Vector3(0,1000,-d),new T.Vector3(0,-1,0))
      const [hit]=ray.intersectObject(mesh)
      assert.ok(hit)
      const expected=(bed?water:s.depth)-floorAt(x,y,s.hazards,bed)
      assert.ok(Math.abs(hit.point.y-expected)<.001,`At ${x}, ${y} got ${hit.point.y}, expected ${expected}`)
    }
  }
  const s={x:-4250,y:-16250,depth:151.97,hazards:[],battle:{relief164:2,index:0}}
  const bed=regionalBed(s)
  sample(s,new T.Vector3(0,2,0),0,bed)
  sample(s,new T.Vector3(75,2,-25),.61,bed)
  sample(s,new T.Vector3(-97,2,60),-.48,bed)
  // The original procedural chart still uses an eight-metre lattice.
  sample({x:0,y:0,depth:44,hazards:[],battle:{current:{}}},new T.Vector3(),0,null)
  sample(s,new T.Vector3(),0,bed)
})

test('a crest exposes the floor to the camera without raising the chart or clamp',()=>{
  const scene=new T.Scene(),draw=floorMesh(scene,{},'')
  const s={x:-11125,y:-27700,depth:9,hazards:[],battle:{relief164:2,index:0}}
  const bed=regionalBed(s),water=s.depth+2.3
  const eye=new T.Vector3(0,water+1,0)
  const floor=draw(s,eye,0,water,bed,water+2)
  assert.ok(floor.visible)
  assert.equal(floor.position.y,water)
  const vertices=floor.geometry.attributes.position
  const version=vertices.version
  eye.y=water-.5
  draw(s,eye,0,water,bed,water-1)
  assert.equal(floor.visible,false)
  eye.y=-100
  draw(s,eye,0,water,bed,water+2)
  const level=eye.y
  eye.y=-100
  draw(s,eye,0,water,bed,water-1)
  assert.equal(eye.y,level)
  assert.equal(vertices.version,version)
})
