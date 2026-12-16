import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {floorMesh} from './floor-mesh.js'
import {floorAt} from './seabed.js'

test('Seabed mesh follows chart depths through rotation, grid reuse and changing banks',()=>{
  const scene=new T.Scene(),draw=floorMesh(scene,{},'')
  const [mesh]=scene.children,vertices=mesh.geometry.attributes.position
  const s={battle:{},x:0,y:0,depth:110,hazards:[]}
  const eye=new T.Vector3(125,-320,38),up=new T.Vector3(0,1,0)
  draw(s,eye,0,s.depth+2.3)
  assert.equal(mesh.visible,false)
  s.battle.current={}
  for(let i=0;i<15;i++){
    const heading=.37*i
    s.x=i*42
    s.y=i*58
    if(i===7)s.hazards.push({x:s.x,y:s.y,limit:125,radius:200})
    if(i===9)s.hazards.length=0
    if(i===14)s.x+=9000
    eye.y=-320
    draw(s,eye,heading,s.depth+2.3)
    assert(mesh.visible)
    mesh.updateMatrixWorld()
    const gap=p=>{
      p.applyAxisAngle(up,-heading)
      return p.y-(s.depth+2.3)+floorAt(p.x+s.x,s.y-p.z,s.hazards)
    }
    for(let j=0;j<vertices.count;j+=19){
      const point=new T.Vector3().fromBufferAttribute(vertices,j).applyMatrix4(mesh.matrixWorld)
      assert(Math.abs(gap(point))<.001)
    }
    assert(gap(eye.clone())>=2.999)
    const version=vertices.version
    draw(s,eye,heading,s.depth+2.3)
    assert.equal(vertices.version,version)
  }
})
