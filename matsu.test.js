import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,ShaderLib,Vector3} from 'three'
import {historical,patrolContact} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const crossing={region:1,transit:'transit-essex'}
const unit=vesselFor(crossing,'C06')
const build=()=>patrolContact(unit,1944)
const point=(attr,i)=>new Vector3().fromBufferAttribute(attr,i)
const section=(attr,part)=>attr.array.slice(part.start*3,part.end*3)

test('Only the Pacific Matsu escort changes in the period roster',()=>{
  assert.equal(unit.name,'Matsu class')
  assert.equal(vesselFor(crossing,'P5').model,'essex')
  assert.equal(vesselFor(crossing,'Sable').name,'Gato class')
  assert.equal(historical(unit,1944).userData.matsuRig.length,9)
  assert.equal(historical(unit,1943).userData.matsuRig,undefined)
  assert.equal(historical({...unit,name:'test escort'},1944).userData.matsuRig,undefined)
})

test('Matsu stays a single indexed draw over two levels and nine separate pivot ranges',()=>{
  const root=build(),{matsuRig,animateDeck}=root.userData
  assert.equal(root.children.length,1)
  const g=root.children[0].geometry
  assert.equal(g.groups.length,0)
  const {position,normal,color}=g.attributes
  assert.equal(color.count,position.count)
  assert.equal(normal.count,position.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(g.index.array instanceof Uint16Array)
  assert.ok(g.index.array.every(i=>i<position.count))
  assert.ok(position.array.buffer.byteLength<1500000)
  const full=g.index.count
  assert.ok(full<=28000*3)
  animateDeck(0,10,0,false,0)
  assert.equal(g.drawRange.start,0)
  assert.ok(g.drawRange.count<full/2)
  const ids=new Set(g.index.array.subarray(0,g.drawRange.count))
  const owners=new Uint8Array(position.count)
  let last=0
  for(const [n,part] of matsuRig.entries()){
    const {start,end}=part
    assert.ok(start>=last&&end>start&&end<=position.count)
    assert.ok(g.index.array.subarray(0,g.drawRange.count).some(i=>i>=start&&i<end),part.name)
    owners.fill(n+1,start,end)
    last=end
  }
  for(let i=0;i<full;i+=3){
    const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2)
    assert.equal(owners[a],owners[b])
    assert.equal(owners[a],owners[c])
    const p=point(position,a)
    assert.ok(point(position,b).sub(p).cross(point(position,c).sub(p)).lengthSq()>0)
  }
  const box=new Box3()
  for(const i of ids)box.expandByPoint(point(position,i))
  const size=box.getSize(new Vector3())
  assert.ok(Math.abs(size.z-unit.length)<.15)
  assert.ok(box.min.y< -3&&box.max.y>19)
  animateDeck(0,10,0,true,0)
  assert.equal(g.drawRange.count,full)
})

test('The waterline stays at the same stations in Economy and near view',()=>{
  const root=build()
  const shot=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,0,z),new Vector3(x?-Math.sign(x):0,0,x?0:-Math.sign(z)))
    return ray.intersectObject(root)[0].point
  }
  for(const near of [true,false]){
    root.userData.animateDeck(0,12,0,near,0)
    assert.ok(Math.abs(shot(0,-55).z+48.104)<.01)
    assert.ok(Math.abs(shot(0,55).z-48.989)<.01)
    for(const s of [-1,1])for(const [z,w] of [[-46,.985],[-27,4.03],[0,4.683],[40,3.315],[47,2.45]])
      assert.ok(Math.abs(shot(12*s,z).x-s*w)<.015)
  }
})

test('Screws turn oppositely and stop independently of turret, AA and light sweeps',()=>{
  const root=build(),{animateDeck,matsuRig}=root.userData
  const {position,normal}=root.children[0].geometry.attributes
  const rest=position.clone(),direction=normal.clone()
  const screws=matsuRig.filter(p=>p.axis==='z')
  assert.equal(screws.length,2)
  assert.equal(screws[0].amplitude,-screws[1].amplitude)
  assert.equal(matsuRig.filter(p=>p.name.startsWith('AA')).length,4)
  animateDeck(.73,10,0,true,0)
  let last=0
  for(const p of matsuRig){
    const origin=new Vector3(...p.pivot)
    const axis=p.axis==='z'?new Vector3(0,0,1):new Vector3(0,1,0)
    const phase=.73*Math.PI/4
    const angle=p.amplitude*(p.axis==='z'?phase:Math.sin(phase*p.cycles))
    assert.deepEqual(position.array.subarray(3*last,3*p.start),rest.array.subarray(3*last,3*p.start))
    for(let i=p.start;i<p.end;i++){
      const expected=point(rest,i).sub(origin).applyAxisAngle(axis,angle).add(origin)
      assert.ok(expected.distanceTo(point(position,i))<1e-5)
      assert.ok(point(direction,i).applyAxisAngle(axis,angle).distanceTo(point(normal,i))<6e-5)
    }
    last=p.end
  }
  const moving=position.clone()
  animateDeck(.73,0,0,true,0)
  for(const p of matsuRig){
    assert.notDeepEqual(section(moving,p),section(rest,p))
    assert.deepEqual(section(position,p),section(p.axis==='z'?rest:moving,p))
  }
})

test('Eight-second wrap, range, damage, pause and culling bound pending GPU updates',()=>{
  const root=build(),{animateDeck}=root.userData
  const {position,normal}=root.children[0].geometry.attributes
  const pose=()=>[position.array.slice(),normal.array.slice()]
  const rest=pose()
  for(let i=1;i<25;i++)animateDeck(i/24,10,.5,true,0)
  const moving=pose()
  for(const a of [position,normal])assert.equal(a.updateRanges.length,9)
  const version=position.version
  animateDeck(1,10,.5,true,0)
  assert.equal(position.version,version)
  for(const [near,loss] of [[true,1],[true,2],[false,0]]){
    animateDeck(2,10,.5,near,loss)
    assert.deepEqual(pose(),rest)
    const v=position.version
    animateDeck(3,10,.5,near,loss)
    assert.equal(position.version,v)
    animateDeck(9,10,.5,true,0)
    assert.deepEqual(pose(),moving)
  }
})

test('Matsu damage and paint uniforms are isolated per ship',()=>{
  const root=weatherHull(build()),other=weatherHull(build())
  const shaders=[root,other].map(model=>{
    const {material}=model.children[0]
    assert.equal(material.defines.ABYSS_MATSU,1)
    const shader={...ShaderLib.standard,uniforms:{}}
    material.onBeforeCompile(shader)
    return shader.uniforms
  })
  root.userData.setDamage(1,new Float32Array([2,4,0]))
  assert.equal(shaders[0].yardLoss.value,1)
  assert.equal(shaders[1].yardLoss.value,0)
  assert.notEqual(root.children[0].geometry.attributes.position.array.buffer,
    other.children[0].geometry.attributes.position.array.buffer)
})
