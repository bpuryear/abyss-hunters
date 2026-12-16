// blender -b --factory-startup --python-exit-code 1 -P models/shelf/shingle.py
// node tools/bake-shingle.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {packMesh} from './pack-mesh.mjs'
import {unpack} from '../models/packed.js'

const rocks=[]
for(const name of ['chips','cobbles']){
  const file=await readFile('results/shelf/'+name+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  scene.updateMatrixWorld(true)
  const pieces=[]
  scene.traverse(node=>{if(node.isMesh)pieces.push(node)})
  assert.equal(pieces.length,1)
  assert.ok(pieces[0].geometry.attributes.uv)
  const {vertices,triangles,binary}=packMesh(pieces[0])
  assert.ok(triangles<=420)
  const uv=pieces[0].geometry.attributes.uv1
  const islands=Uint8Array.from({length:vertices},(_,i)=>Math.round(16*uv.getX(i)))
  assert.equal(new Set(islands).size,name==='chips'?13:11)
  const item={name,vertices,triangles,islands:gzipSync(islands).toString('base64')}
  const g=unpack(item,Uint8Array.from(binary).buffer)
  const p=g.attributes.position
  for(let i=0;i<vertices;i++){
    assert.ok(Math.hypot(p.getX(i),p.getZ(i))<1.201)
    assert.ok(p.getY(i)<=.281&&p.getY(i)>=-.35)
  }
  // Omit faces already below the local sediment plane. After the
  // range fade buries 10 cm, the distant pass only needs upper faces.
  const near=[],far=[]
  for(let i=0;i<g.index.count;i+=3){
    const ids=Array.from(g.index.array.subarray(i,i+3))
    assert.equal(new Set(ids.map(k=>islands[k])).size,1)
    const top=Math.max(...ids.map(k=>p.getY(k)))
    if(top>.06)far.push(...ids)
    else if(top>-.02)near.push(...ids)
  }
  // Share one index buffer between levels, with the distant subset first.
  const ordered=[...far,...near]
  const visible=Buffer.concat([binary.subarray(0,vertices*24),Buffer.from(Uint16Array.from(ordered).buffer)])
  item.triangles=ordered.length/3
  item.distant=far.length/3
  item.data=gzipSync(visible,{level:9}).toString('base64')
  rocks.push(item)
  console.log(name,vertices,'vertices, near/far triangles',item.triangles,item.distant)
}
await writeFile('models/shingle.json',JSON.stringify(rocks)+'\n')
