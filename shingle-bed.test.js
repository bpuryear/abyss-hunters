import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {floorMesh} from './floor-mesh.js'
import {shingleBed} from './models/shingle-bed.js'

function fixture(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1.6,.1,500)
  const uniforms={adaptiveShelf:{value:false}}
  const floor=floorMesh(scene,uniforms,''),scatter=shingleBed(uniforms,'')
  const s={x:0,y:0,depth:9,hazards:[]}
  const bed={id:'gebco26-0-0',elevation:(x,y)=>-18+.02*x-.03*y+.00012*x*y}
  function render(x,light=false,chart=bed,alt=0){
    camera.position.set(x,alt,0)
    camera.lookAt(x,-8,-14)
    const patch=floor(s,camera.position,0,11,chart)
    scatter(patch,chart,camera,light)
    return patch
  }
  return {render,bed,camera,adaptiveShelf:uniforms.adaptiveShelf}
}

function meshMatrices(mesh){
  const m=new T.Matrix4(),result=[]
  assert.ok(mesh.visible&&mesh.count>0&&mesh.count<=mesh.instanceMatrix.count)
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m)
    result.push(m.clone())
  }
  return result
}

function matrices(patch){
  return patch.children.flatMap(meshMatrices)
}

test('both stone groups draw within allocated capacity from first focus and hide on inactive views',()=>{
  const {render}=fixture()
  const patch=render(0)
  assert.equal(patch.children.length,4)
  const first=matrices(patch)
  assert.ok(first.length>2)
  assert.deepEqual(matrices(render(0)),first)
  const {hasGravel,gravelShade}=patch.material.uniforms
  assert.ok(hasGravel.value&&gravelShade.value.image.data.some(n=>n>0))
  render(0,true)
  assert.equal(hasGravel.value,false)
  assert.ok(patch.children.every(m=>!m.visible&&!m.count))
  assert.deepEqual(matrices(render(0)),first)
  render(0,false,undefined,20)
  assert.ok(patch.children.every(m=>!m.visible&&!m.count))
  render(0,false,{id:'other',elevation:()=>-18})
  assert.equal(hasGravel.value,false)
  assert.ok(patch.children.every(m=>!m.visible&&!m.count))
})

test('adaptive detail keeps the same stones within 17 m through Economy and restores full detail',()=>{
  const {render,camera,adaptiveShelf}=fixture()
  const x=40,patch=render(x),meshes=patch.children.slice()
  const {hasGravel,gravelShade}=patch.material.uniforms
  const map=gravelShade.value,version=map.version
  const full=meshes.map(meshMatrices)
  const distance=m=>new T.Vector3().setFromMatrixPosition(m).applyMatrix4(patch.matrixWorld).distanceTo(camera.position)
  const near=[0,2].map(i=>full[i].filter(m=>distance(m)<=17))
  assert.ok(full.flat().every(m=>distance(m)<=34))
  assert.ok(full.flat().some(m=>distance(m)>33))

  function reduced(){
    adaptiveShelf.value=true
    render(x,true)
    assert.equal(hasGravel.value,true)
    assert.equal(gravelShade.value,map)
    assert.equal(map.version,version)
    assert.equal(patch.children.length,4)
    meshes.forEach((mesh,i)=>assert.equal(patch.children[i],mesh))
    assert.deepEqual([meshes[0],meshes[2]].map(meshMatrices),near)
    assert.ok([meshes[1],meshes[3]].every(m=>!m.visible&&!m.count))
  }
  reduced()
  adaptiveShelf.value=false
  render(x,true)
  assert.equal(hasGravel.value,false)
  assert.ok(meshes.every(m=>!m.visible&&!m.count))
  reduced()
  adaptiveShelf.value=false
  render(x)
  assert.deepEqual(patch.children.map(meshMatrices),full)
})

test('culling centres lie on the actual floor triangles and height samples track refreshed geometry',()=>{
  const {render}=fixture()
  for(const x of [-40,0,40]){
    const patch=render(x),p=patch.geometry.attributes.position
    const heights=patch.children[0].material.uniforms.heights.value.image.data
    assert.equal(p.count,heights.length)
    for(let i=0;i<p.count;i++)assert.equal(heights[i],p.getY(i))
    for(const m of matrices(patch)){
      const center=new T.Vector3().setFromMatrixPosition(m).applyMatrix4(patch.matrixWorld)
      const eye=center.clone()
      eye.y+=5
      const ray=new T.Raycaster(eye,new T.Vector3(0,-1,0))
      const [hit]=ray.intersectObject(patch,false)
      assert.ok(hit&&hit.point.distanceTo(center)<.00001)
    }
  }
})

test('shingle contact texture shifts by exactly 200 texels across a 62.5 m floor snap',()=>{
  const {render}=fixture()
  const sample=x=>render(x).material.uniforms.gravelShade.value.image.data.slice()
  const a=sample(31.24),b=sample(31.26)
  let count=0
  // Compare the entire visible contact disk, within both 82 m patches.
  for(let i=52;i<260;i++)for(let j=152;j<360;j++){
    const pixel=j*512+i
    assert.equal(a[pixel+200],b[pixel])
    if(b[pixel])count++
  }
  assert.ok(count>500)
})

test('each stone keeps its identity in both tiers and omitted faces are below the sediment',()=>{
  const {render}=fixture()
  const patch=render(0)
  for(const [index,stones] of [[0,13],[2,11]]){
    const near=patch.children[index].geometry,far=patch.children[index+1].geometry
    const {position,island}=near.attributes
    assert.equal(island.count,position.count)
    assert.equal(new Set(island.array).size,stones)
    assert.equal(island,far.attributes.island)
    assert.equal(near.index,far.index)
    assert.ok(far.drawRange.count>0&&far.drawRange.count<near.index.count*.6)
    for(let k=0;k<near.index.count;k+=3){
      const ids=near.index.array.subarray(k,k+3)
      assert.ok(ids.every(i=>island.getX(i)===island.getX(ids[0])))
      if(k>=far.drawRange.count)assert.ok(ids.every(i=>position.getY(i)<=.06))
    }
  }
})
