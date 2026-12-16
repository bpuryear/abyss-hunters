// blender -b -t 2 --python-exit-code 1 -P models/fauna/gannet.py -- results/gannet
// node tools/bake-gannet.mjs results/gannet/gannet.glb
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {packMesh} from './pack-mesh.mjs'

const bytes=await readFile(process.argv[2])
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld(true)
const parts=[]
scene.traverse(mesh=>{
  if(!mesh.isMesh)return
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  assert.ok(g.attributes.uv&&g.index&&!mesh.material.map)
  const colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)mesh.material.color.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  parts.push(g)
})
const g=mergeGeometries(parts)
g.computeBoundingBox()
const span=g.boundingBox.getSize(new T.Vector3())
assert.ok(span.x>1.7&&span.x<2&&span.z>.84&&span.z<1.02&&span.y<.3)
const {binary,vertices,triangles}=packMesh(new T.Mesh(g,new T.MeshBasicMaterial()))
const data=gzipSync(binary,{level:9}).toString('base64')
await writeFile('models/gannet.json',JSON.stringify({vertices,triangles,data})+'\n')
console.log({vertices,triangles,span,bytes:data.length})
