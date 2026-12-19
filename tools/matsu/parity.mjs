// node tools/matsu/parity.mjs path/to/exports
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {AnimationMixer,LoopOnce,Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {matsu} from '../../models/matsu.js'

assert(process.argv[2],'Supply the directory containing Matsu.glb')
const bytes=readFileSync(join(process.argv[2],'Matsu.glb'))
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
const root=matsu(),{animateDeck,matsuRig}=root.userData
assert.equal(root.children.length,1)
const [mesh]=root.children,{geometry}=mesh
const {position,normal}=geometry.attributes

// Reconstruct pack.mjs offsets independently, including the fixed hull.
const parts=[]
scene.traverse(obj=>{if(obj.isMesh)parts.push(obj)})
parts.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)
let offset=0
const spans=[]
for(const part of parts){
  const start=offset
  offset+=part.geometry.attributes.position.count
  if(part.name==='Hull')continue
  const {name}=part
  const rig=matsuRig.find(r=>r.name===name)
  assert.deepEqual([rig.start,rig.end],[start,offset],name)
  spans.push({part,start:rig.start,end:rig.end,stats:{name,maxMetres:0,maxNormalError:0,maxTravel:0}})
}
assert.equal(offset,position.count)
assert.equal(spans.length,9)
assert.equal(matsuRig.length,9)
assert.equal(animations.length,1)
const [clip]=animations
assert.equal(clip.duration,8)
assert.deepEqual(clip.tracks.map(t=>t.name).sort(),spans.map(s=>s.part.name+'.quaternion').sort())
const frames=193
for(const track of clip.tracks){
  assert.equal(track.times.length,frames)
  track.times.forEach((time,i)=>assert(Math.abs(time-i/24)<1e-6,track.name))
}

// Clamp at frame 192 so we check the exported endpoint against the runtime wrap.
const mixer=new AnimationMixer(scene)
const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
action.clampWhenFinished=true
action.play()
const expected=new Vector3(),actual=new Vector3(),rest=new Vector3()
const sourceMatrix=new Matrix3(),runtimeMatrix=new Matrix3()
const initial=position.clone()
let maxUploadBytes=0
for(let frame=0;frame<frames;frame++){
  const time=frame/24
  mixer.setTime(time)
  scene.updateMatrixWorld(true)
  position.clearUpdateRanges()
  normal.clearUpdateRanges()
  animateDeck(time,1,0,true,false)
  root.updateMatrixWorld(true)
  runtimeMatrix.getNormalMatrix(mesh.matrixWorld)
  let upload=0
  for(const attr of [position,normal]){
    for(const range of attr.updateRanges)upload+=range.count*attr.array.BYTES_PER_ELEMENT
  }
  maxUploadBytes=Math.max(maxUploadBytes,upload)
  for(const {part,start,end,stats} of spans){
    const src=part.geometry.attributes
    sourceMatrix.getNormalMatrix(part.matrixWorld)
    for(let i=start;i<end;i++){
      expected.fromBufferAttribute(src.position,i-start).applyMatrix4(part.matrixWorld)
      actual.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
      stats.maxMetres=Math.max(stats.maxMetres,expected.distanceTo(actual))
      rest.fromBufferAttribute(initial,i).applyMatrix4(mesh.matrixWorld)
      stats.maxTravel=Math.max(stats.maxTravel,actual.distanceTo(rest))
      expected.fromBufferAttribute(src.normal,i-start).applyNormalMatrix(sourceMatrix)
      actual.fromBufferAttribute(normal,i).applyNormalMatrix(runtimeMatrix)
      stats.maxNormalError=Math.max(stats.maxNormalError,expected.distanceTo(actual))
    }
  }
}
const nearTriangles=geometry.drawRange.count/3
assert.equal(nearTriangles,geometry.index.count/3)
animateDeck(1,1,0,false,false)
const distantTriangles=geometry.drawRange.count/3
assert(distantTriangles>0&&distantTriangles<nearTriangles)
const movingVertices=spans.reduce((sum,s)=>sum+s.end-s.start,0)
console.log({frames,vertices:offset,movingVertices,vertexSamples:frames*movingVertices,
  nearTriangles,distantTriangles,maxUploadBytes})
console.table(spans.map(s=>s.stats))
for(const {stats} of spans){
  assert(stats.maxTravel>.01,stats.name+' static')
  // Float32 transforms and two rounds of signed 16-bit normal quantization.
  assert(stats.maxMetres<1e-5,stats.name+' position')
  assert(stats.maxNormalError<6e-5,stats.name+' normal')
}
