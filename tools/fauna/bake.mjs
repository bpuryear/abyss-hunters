// Fit one harmonic of the original skeletal swim to a compact patrol mesh.
// Offline only. Keep full-resolution armatures for the close study camera.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {packMesh} from '../pack-mesh.mjs'

const file=readFileSync('results/fauna/dolphin.glb')
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer,'')
const children=[]
scene.traverse(o=>{if(o.isMesh)children.push(o)})
assert.equal(children.length,1)
const [mesh]=children,[clip]=animations,g=mesh.geometry
const mixer=new T.AnimationMixer(scene)
mixer.clipAction(clip).play()
const samples=16,tau=2*Math.PI,p=new T.Vector3()
const frames=Array.from({length:samples},(_,f)=>{
  mixer.setTime(f*clip.duration/samples)
  scene.updateMatrixWorld(true)
  mesh.skeleton.update()
  return Array.from({length:g.attributes.position.count},(_,i)=>mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).clone())
})
const cells=new Map(),vertices=[],color=g.attributes.color
const remap=frames[0].map((v,i)=>{
  const key=v.toArray().map(a=>Math.round(a/.034)).join(',')
  if(!cells.has(key)){
    cells.set(key,vertices.length)
    vertices.push({p:new T.Vector3(),rgb:new T.Vector3(),u:new T.Vector3(),v:new T.Vector3(),count:0})
  }
  const index=cells.get(key),bucket=vertices[index]
  for(let f=0;f<samples;f++){
    bucket.p.addScaledVector(frames[f][i],1/samples)
    bucket.u.addScaledVector(frames[f][i],2*Math.cos(f*tau/samples)/samples)
    bucket.v.addScaledVector(frames[f][i],2*Math.sin(f*tau/samples)/samples)
  }
  bucket.count++
  bucket.rgb.add(p.fromBufferAttribute(color,i))
  return index
})
const index=[],seen=new Set()
for(let i=0;i<g.index.count;i+=3){
  const ids=[0,1,2].map(d=>remap[g.index.getX(i+d)])
  if(new Set(ids).size<3)continue
  const key=ids.slice().sort((a,b)=>a-b).join(',')
  if(seen.has(key))continue
  seen.add(key)
  index.push(...ids)
}
const geometry=new T.BufferGeometry()
for(const v of vertices)for(const k of ['p','rgb','u','v'])v[k].divideScalar(v.count)
geometry.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(v=>v.p.toArray()),3))
geometry.setAttribute('color',new T.Float32BufferAttribute(vertices.flatMap(v=>v.rgb.toArray()),3))
geometry.setIndex(index)
geometry.computeVertexNormals()
const packed=packMesh(new T.Mesh(geometry))
const coeffs=['u','v'].map(k=>Buffer.from(vertices.flatMap(v=>v[k].toArray().map(a=>{
  assert(Math.abs(a)<.254)
  return Math.round(a*500)
}))))
let peak=0,total=0
for(const [original,i] of remap.entries()){
  const v=vertices[i]
  for(let j=0;j<samples;j++){
    p.copy(v.p).addScaledVector(v.u,Math.cos(j*tau/samples)).addScaledVector(v.v,Math.sin(j*tau/samples))
    const d=p.distanceTo(frames[j][original])
    peak=Math.max(d,peak);total+=d*d
  }
}
const payload=gzipSync(Buffer.concat([packed.binary,...coeffs]),{level:9})
const out={source:createHash('sha256').update(file).digest('hex'),duration:clip.duration,
  vertices:packed.vertices,triangles:packed.triangles,data:payload.toString('base64')}
console.log(out.vertices,out.triangles,payload.length,'bytes, sample RMS',Math.sqrt(total/(samples*remap.length)),'peak',peak)
writeFileSync('models/dolphin.json',JSON.stringify(out)+'\n')
