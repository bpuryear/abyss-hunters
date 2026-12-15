// From the project root: export the three Blender scripts in models/crossing,
// then run node tools/bake-convoy216.mjs. Puffin exports as puffin_tug.glb.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {gzipSync,gunzipSync} from 'node:zlib'
import {Box3,Mesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {packMesh} from './pack-mesh.mjs'
import {decode,unpack} from '../models/packed.js'

const source=new URL('../results/crossing/',import.meta.url)
const target=new URL('../models/crossing/',import.meta.url)
await mkdir(target,{recursive:true})
const loader=new GLTFLoader()
for(const name of ['fjord','bergen','puffin']){
  const tug=name==='puffin'
  const bytes=await readFile(new URL(tug?'puffin_tug.glb':name+'.glb',source))
  const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  scene.updateMatrixWorld(true)
  const groups=new Map(['Hull','Detail','Glass','Rubber','Rigging'].map(key=>[key,[]]))
  scene.traverse(node=>{
    if(!node.isMesh)return
    const m=node.material
    assert.ok(!node.isSkinnedMesh&&node.matrixWorld.determinant()>0)
    assert.ok(!m.map&&m.opacity===1&&m.vertexColors&&m.color.toArray().every(v=>v===1))
    const part=node.geometry.clone().applyMatrix4(node.matrixWorld)
    part.deleteAttribute('uv')
    assert.ok(groups.has(m.name),'Unknown finish '+m.name)
    groups.get(m.name).push(part)
  })
  // Keep one indexed draw. The last range can be omitted for distant views.
  const parts=[],ranges=[]
  for(const [finish,group] of groups){
    if(!group.length)continue
    parts.push(...group)
    ranges.push({name:finish,
      vertices:group.reduce((n,g)=>n+g.attributes.position.count,0),
      triangles:group.reduce((n,g)=>n+g.index.count/3,0)})
  }
  const {vertices,triangles,binary}=packMesh(new Mesh(mergeGeometries(parts)))
  const data=gzipSync(binary,{level:9}).toString('base64')
  const output={vertices,triangles,ranges,data}
  // Check the actual runtime representation, including the 16-bit index.
  const raw=gunzipSync(decode(data))
  const mesh=unpack(output,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
  assert.equal(mesh.index.count,parts.reduce((n,g)=>n+g.index.count,0))
  assert.ok(mesh.index.array.every(i=>i<vertices))
  mesh.computeBoundingBox()
  const {min,max}=mesh.boundingBox
  assert.deepEqual(mesh.boundingBox,new Box3().setFromObject(scene,true))
  const [length,beam,draft]=tug?[42,11,3.8]:[148,22,8]
  const close=(a,b)=>Math.abs(a-b)<.4
  assert.ok(close(min.z,-length/2)&&close(max.z,length/2))
  assert.ok(close(min.x,-beam/2)&&close(max.x,beam/2))
  assert.ok(close(min.y,-draft)&&max.y>draft)
  // Blender +Y bow, +Z up converts to -Z bow, +Y up. Near the loaded
  // waterline the pointed bow is narrower than the working stern.
  let bow=0,stern=0
  const p=mesh.attributes.position
  for(let i=0;i<vertices;i++){
    if(Math.abs(p.getY(i))>=draft/2)continue
    if(p.getZ(i)<-.45*length)bow=Math.max(bow,Math.abs(p.getX(i)))
    if(p.getZ(i)>.45*length)stern=Math.max(stern,Math.abs(p.getX(i)))
  }
  assert.ok(bow>0&&bow<stern,name+' must face -Z')
  await writeFile(new URL(name+'.json',target),JSON.stringify(output)+'\n')
  console.log(name,vertices,'vertices',triangles,'triangles',min.toArray(),max.toArray())
}
