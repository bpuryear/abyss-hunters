// Rebuild the 1987 convoy from Blender exports. A single indexed draw per ship.
// UVs stay with the authoring GLBs. The in-game finish is in hull coordinates.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {Mesh} from 'three'
import {packMesh} from '../pack-mesh.mjs'

const material=['Hull','Glass','Rubber','Detail','Rigging']
const catalog={}
for(const [kind,id] of Object.entries({liner:'fjord',bergen:'bergen',tug:'puffin_tug'})){
  const file=readFileSync('results/crossing/'+id+'.glb')
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer,'')
  assert.equal(animations.length,0,'Animated parts require a separate draw')
  scene.updateMatrixWorld()
  const bins=material.map(()=>[])
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const m=mesh.material,bin=bins[material.indexOf(m.name)]
    assert(bin&&!mesh.isSkinnedMesh&&!m.map&&m.color.getHex()===0xffffff&&mesh.matrixWorld.determinant()>0,m.name)
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    assert(g.attributes.uv&&g.index&&g.attributes.color)
    g.deleteAttribute('uv')
    bin.push(g)
  })
  const parts=[],counts=[]
  for(const bin of bins){
    const g=bin.length?mergeVertices(mergeGeometries(bin),1e-6):null
    if(g)parts.push(g)
    counts.push(g?.attributes.position.count??0)
  }
  const {binary,...meta}=packMesh(new Mesh(mergeGeometries(parts)))
  const rigging=parts.at(-1).index.count
  assert(counts[0]&&counts[1]&&counts[3]&&counts[4])
  const data=gzipSync(binary,{level:9}).toString('base64')
  console.log(id,meta,counts,rigging/3,'rigging triangles',data.length,'bytes')
  catalog[kind]={id,...meta,counts,rigging,data}
}
writeFileSync('models/crossing.json',JSON.stringify(catalog)+'\n')
