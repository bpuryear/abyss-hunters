// node tools/pack-naval.mjs path/to/exported/models
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Mesh,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {navalRegister} from '../naval-register.js'
import {packMesh} from './pack-mesh.mjs'

// Optional model names rebuild only the selected boats in the packed register.
const selected=new Set(process.argv.slice(3))
for(const id of selected)assert(navalRegister.some(unit=>unit.model===id),id)
const entries=selected.size?JSON.parse(readFileSync('models/naval.json','utf8')):{}
for(const unit of navalRegister){
  if(selected.size&&!selected.has(unit.model))continue
  const path=join(process.argv[2],unit.model+'.glb')
  const bytes=readFileSync(path)
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  scene.updateMatrixWorld(true)
  const meshes=[]
  scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
  // Append the rigid spans to the original hull once at export. Each
  // screw owns its vertices, even when a bearing meets the hub.
  let [mesh]=meshes
  const screws=[]
  if(meshes.length>1){
    assert.equal(mesh.name,unit.model)
    let start=mesh.geometry.attributes.position.count
    const buffers=[mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)]
    for(const part of meshes.slice(1)){
      const {turns}=part.userData
      assert(part.parent===mesh&&!part.isSkinnedMesh&&part.name.endsWith('Screw'))
      assert(Number.isInteger(turns)&&turns!==0)
      assert(part.material===mesh.material)
      const end=start+part.geometry.attributes.position.count
      const pivot=part.getWorldPosition(new Vector3()).toArray()
      screws.push({name:part.name,start,end,pivot,turns})
      buffers.push(part.geometry.clone().applyMatrix4(part.matrixWorld))
      start=end
    }
    mesh=new Mesh(mergeGeometries(buffers),mesh.material)
  }
  const bounds=new Box3().setFromObject(mesh,true)
  const size=bounds.getSize(new Vector3())
  console.log(unit.model,size.toArray().map(n=>n.toFixed(2)),bounds.min.y.toFixed(1),mesh.geometry.attributes.position.count,mesh.geometry.index.count/3)
  assert(Math.abs(size.z-unit.length)<unit.length*.05&&bounds.min.y<0&&bounds.max.y>0)
  // Drop only small, disconnected fittings. Removing individual triangles
  // from a curved hull opens visible holes along the waterline.
  const geo=mesh.geometry,idx=geo.index.array,p=geo.attributes.position
  const duplicate=new Map(),parent=[]
  const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*10000)).join(',')
  for(let i=0;i<p.count;i++){
    const k=key(i)
    if(!duplicate.has(k))duplicate.set(k,i)
    parent.push(duplicate.get(k))
  }
  function root(i){
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
  }
  for(let i=0;i<idx.length;i+=3){
    const a=root(idx[i])
    parent[root(idx[i+1])]=a
    parent[root(idx[i+2])]=a
  }
  const pieces=new Map(),pt=new Vector3()
  for(let i=0;i<p.count;i++){
    const r=root(i)
    if(!pieces.has(r))pieces.set(r,new Box3())
    pieces.get(r).expandByPoint(pt.fromBufferAttribute(p,i))
  }
  // On short hulls a metre-wide fitting still carries a visible part of the profile.
  const cutoff=Math.min(1.2,unit.length*.013)
  const large=[],small=[]
  for(let i=0;i<idx.length;i+=3){
    const size=pieces.get(root(idx[i])).getSize(pt)
    const rotor=screws.length&&idx[i]>=screws[0].start
    const batch=rotor||Math.max(size.x,size.y,size.z)>cutoff?large:small
    batch.push(idx[i],idx[i+1],idx[i+2])
  }
  geo.setIndex(large.concat(small))
  const {binary,...stats}=packMesh(mesh)
  entries[unit.model]={...stats,distant:large.length/3,...(screws.length&&{screws}),data:gzipSync(binary,{level:9}).toString('base64')}
}
writeFileSync('models/naval.json',JSON.stringify(entries,null,1)+'\n')
