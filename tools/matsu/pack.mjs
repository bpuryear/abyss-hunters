// node tools/matsu/pack.mjs path/to/exports models/matsu.json
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {Mesh,Vector3,Float32BufferAttribute} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {packMesh} from '../pack-mesh.mjs'
import {decode,unpack} from '../../models/packed.js'

const [folder,output]=process.argv.slice(2)
const names=['Hull','ForeGun','AftGun','AAFore','AAAft','AAPort','AAStarboard',
  'Searchlight','PortScrew','StarboardScrew'].sort()

async function load(file){
  const bytes=readFileSync(join(folder,file))
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  scene.updateMatrixWorld(true)
  const parts=new Map()
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {name,geometry}=mesh
    assert(!parts.has(name)&&!mesh.isSkinnedMesh&&!mesh.material.map,name)
    assert(geometry.index?.count>0&&geometry.index.count%3===0,name)
    assert(geometry.index.array.every(i=>i<geometry.attributes.position.count),name)
    parts.set(name,mesh)
  })
  assert.deepEqual([...parts.keys()].sort(),names,file)
  return parts
}

// Cyclic permutations preserve winding. Count occurrences separately for each
// moving part, since coincident faces may move apart during animation.
function faces(g){
  const p=g.attributes.position,idx=g.index.array
  const points=Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)].join(','))
  const keys=[]
  for(let i=0;i<idx.length;i+=3){
    const a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]]
    keys.push([a+';'+b+';'+c,b+';'+c+';'+a,c+';'+a+';'+b].sort()[0])
  }
  return keys
}

const full=await load('Matsu.glb'),lod=await load('Matsu-LOD1.glb')
const parts=[],rig=[],coarse=[],detail=[]
let start=0
for(const name of names){
  const mesh=full.get(name),low=lod.get(name)
  const pivot=mesh.getWorldPosition(new Vector3()).toArray()
  if(name!=='Hull'){
    const {axis,amplitude,turnCycles:cycles}=mesh.userData
    assert(['y','z'].includes(axis)&&Number.isFinite(amplitude)&&Number.isInteger(cycles),name)
    rig.push({name,start,end:start+mesh.geometry.attributes.position.count,pivot,axis,amplitude,cycles})
  }
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  const needed=new Map()
  for(const key of faces(low.geometry.clone().applyMatrix4(low.matrixWorld))){
    needed.set(key,(needed.get(key)||0)+1)
  }
  faces(g).forEach((key,i)=>{
    const count=needed.get(key),target=count?coarse:detail
    if(count===1)needed.delete(key)
    else if(count)needed.set(key,count-1)
    for(let j=0;j<3;j++)target.push(start+g.index.array[3*i+j])
  })
  assert(!needed.size,`${name} LOD1 triangle missing in full mesh: ${needed.keys().next().value}`)

  // Bake each material's tint before replacing the materials with one white draw.
  const {color}=g.attributes,tint=mesh.material.color.toArray()
  const rgb=new Float32BufferAttribute(color.count*3,3)
  for(let i=0;i<color.count;i++)for(let j=0;j<3;j++){
    rgb.setComponent(i,j,color.getComponent(i,j)*tint[j])
  }
  g.setAttribute('color',rgb)
  parts.push(g)
  start+=g.attributes.position.count
}

const geometry=mergeGeometries(parts)
geometry.setIndex(coarse.concat(detail))
const {vertices,triangles,binary}=packMesh(new Mesh(geometry))
const data=gzipSync(binary,{level:9}).toString('base64')
const packed={vertices,triangles,distant:coarse.length/3,rig,data}
const restored=unpack(packed,Uint8Array.from(gunzipSync(decode(data))).buffer)
assert.deepEqual(restored.index.array,geometry.index.array)
assert.deepEqual(restored.attributes.position.array,geometry.attributes.position.array)
for(const [key,scale] of [['normal',32767],['color',65535]]){
  const src=geometry.attributes[key],dst=restored.attributes[key]
  for(let i=0;i<vertices;i++)for(let j=0;j<3;j++){
    assert(Math.abs(src.getComponent(i,j)-dst.getComponent(i,j))<=.51/scale,`${key} at vertex ${i}`)
  }
}
writeFileSync(output,JSON.stringify(packed,null,1)+'\n')
console.log(output,{vertices,triangles,distant:packed.distant})
