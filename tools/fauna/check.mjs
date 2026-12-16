// node tools/fauna/check.mjs — check the exported metre-scale GLBs without WebGL.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {AnimationMixer,Box3,LoopOnce,Vector3,REVISION} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const dir=new URL('../../results/fauna/',import.meta.url)
// Approximate rest extents, XYZ in metres. Lobster includes antennae,
// medusa includes trailing tentacles. Allow 10% for changes to the pose.
const reference={
  dolphin:[.90,.83,2.65], seal:[.82,.39,1.85], medusa:[.93,2.03,.60],
  wolffish:[.31,.26,1.18], lobster:[.33,.17,.76]
}
const limits={relativeSizeError:.10,minAreaM2:1e-14,maxLoopErrorM:1e-5,minMotionM:.001}
const xyz=v=>v.toArray().map(n=>Number(n.toFixed(6)))
const bounds=box=>({min:xyz(box.min),max:xyz(box.max)})
const precision=n=>Number(n.toPrecision(7))

function geometry(mesh){
  const {index,attributes:{position,normal,uv,color,skinIndex,skinWeight}}=mesh.geometry
  const n=position.count
  assert(n>0 && position.itemSize===3,'empty or malformed positions')
  assert(normal?.count===n && normal.itemSize===3,'missing normals')
  assert(uv?.count===n && uv.itemSize===2,'missing UVs')
  assert(color?.count===n && [3,4].includes(color.itemSize) && mesh.material.vertexColors,'missing vertex colours')
  if(mesh.isSkinnedMesh)assert(skinIndex?.count===n && skinWeight?.count===n,'missing skin data')
  const v=new Vector3()
  for(let i=0;i<n;i++){
    assert(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<.001,'invalid normal at '+i)
    for(const attr of [uv,color]){
      for(let j=0;j<attr.itemSize;j++){
        const value=attr.getComponent(i,j)
        assert(value>=0 && value<=1,(attr===uv?'UV':'colour')+' outside [0,1] at '+i)
      }
    }
    if(mesh.isSkinnedMesh){
      let sum=0
      for(let j=0;j<4;j++){
        const joint=skinIndex.getComponent(i,j),weight=skinWeight.getComponent(i,j)
        assert(mesh.skeleton.bones[joint] && weight>=0,'invalid skin data at '+i)
        sum+=weight
      }
      assert(Math.abs(sum-1)<.0001,'invalid weight sum at '+i)
    }
  }
  const indices=index?.array??Uint32Array.from({length:n},(_,i)=>i)
  assert(indices.length && indices.length%3===0,'invalid triangle count')
  assert(indices.every(i=>i<n),'invalid triangle index')
  let collapsedUVs=0
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const u=uv.getX(a),w=uv.getY(a)
    // These local charts may mirror or repeat on distinct parts.
    if((uv.getX(b)-u)*(uv.getY(c)-w)===(uv.getY(b)-w)*(uv.getX(c)-u))collapsedUVs++
  }
  const points=Array.from({length:n},()=>new Vector3())
  return {mesh,indices,points,collapsedUVs}
}

function sample(scene,parts,initial){
  scene.updateMatrixWorld(true)
  const box=new Box3(),ab=new Vector3(),ac=new Vector3()
  let maxDelta=0,degenerates=0,minArea=Infinity
  for(const [k,{mesh,indices,points}] of parts.entries()){
    for(let i=0;i<points.length;i++){
      // Includes skinning, morph weights and rigid node animation.
      const p=mesh.getVertexPosition(i,points[i]).applyMatrix4(mesh.matrixWorld)
      assert(Number.isFinite(p.lengthSq()),mesh.name+' non-finite position at '+i)
      box.expandByPoint(p)
      if(initial)maxDelta=Math.max(maxDelta,p.distanceTo(initial[k][i]))
    }
    for(let i=0;i<indices.length;i+=3){
      const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]]
      const area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()/2
      if(area<=limits.minAreaM2)degenerates++
      minArea=Math.min(minArea,area)
    }
  }
  return {box,maxDelta,degenerates,minArea}
}

function cycle(scene,parts,clip){
  assert(clip.validate() && clip.duration>0 && clip.tracks.length,'invalid clip')
  const mixer=new AnimationMixer(scene)
  // Preserve the true final pose. Repeating the clip would hide a seam.
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const keys=new Set([0,clip.duration])
  for(const track of clip.tracks)for(const t of track.times)keys.add(t)
  const times=[...keys].sort((a,b)=>a-b)
  const swept=new Box3()
  let initial,maxMotionM=0,loopErrorM=0,minAreaM2=Infinity,maxDegenerateTriangles=0
  for(let i=0;i<times.length*2-1;i++){
    const j=Math.floor(i/2)
    const t=i%2?(times[j]+times[j+1])/2:times[j]
    mixer.setTime(t)
    const frame=sample(scene,parts,initial)
    if(i===0)initial=parts.map(({points})=>points.map(p=>p.clone()))
    if(t===clip.duration)loopErrorM=frame.maxDelta
    swept.union(frame.box)
    maxMotionM=Math.max(maxMotionM,frame.maxDelta)
    minAreaM2=Math.min(minAreaM2,frame.minArea)
    maxDegenerateTriangles=Math.max(maxDegenerateTriangles,frame.degenerates)
  }
  return {clip:clip.name,seconds:precision(clip.duration),samples:times.length*2-1,
    sweptBoundsM:bounds(swept),maxMotionM:precision(maxMotionM),loopErrorM:precision(loopErrorM),
    minAreaM2:precision(minAreaM2),maxDegenerateTriangles}
}

async function check(id){
  const file=id+'.glb',bytes=await readFile(new URL(file,dir))
  const sha256=createHash('sha256').update(bytes).digest('hex')
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  const parts=[]
  scene.traverse(m=>{
    if(!m.isMesh)return
    try{parts.push(geometry(m))}catch(e){throw Error(m.name+' '+e.message)}
  })
  assert(parts.length,'no meshes')
  assert.equal(animations.length,1,'expected one loop')
  const rest=sample(scene,parts)
  const restSizeM=xyz(rest.box.getSize(new Vector3()))
  const result={file,sha256,bytes:bytes.length,meshes:parts.length,
    vertices:parts.reduce((n,p)=>n+p.points.length,0),
    uvVertices:parts.reduce((n,p)=>n+p.mesh.geometry.attributes.uv.count,0),
    colourVertices:parts.reduce((n,p)=>n+p.mesh.geometry.attributes.color.count,0),
    triangles:parts.reduce((n,p)=>n+p.indices.length/3,0),
    collapsedUVs:parts.reduce((n,p)=>n+p.collapsedUVs,0),
    restSizeM,restBoundsM:bounds(rest.box),restDegenerateTriangles:rest.degenerates,
    ...cycle(scene,parts,animations[0])}
  const errors=[]
  if(restSizeM.some((s,i)=>Math.abs(s/reference[id][i]-1)>limits.relativeSizeError))errors.push('unexpected scale')
  // Each clip moves in place. Catch unbounded translations or exploding rigs.
  if(result.maxMotionM>Math.max(...reference[id]))errors.push('motion exceeds body size')
  if(result.collapsedUVs)errors.push('collapsed UV triangles')
  if(rest.degenerates || result.maxDegenerateTriangles)errors.push('degenerate geometry')
  if(result.maxMotionM<limits.minMotionM)errors.push('insufficient motion')
  if(result.loopErrorM>limits.maxLoopErrorM)errors.push('open loop')
  return {...result,errors}
}

const animals=[]
for(const id of Object.keys(reference)){
  try{animals.push(await check(id))}
  catch(e){animals.push({file:id+'.glb',errors:[e.message]})}
}
const passed=animals.every(a=>!a.errors.length)
const report={passed,threeRevision:REVISION,sampling:'Every key time and intervening midpoint',limits,animals}
await writeFile(new URL('checks.json',dir),JSON.stringify(report,null,2)+'\n')
console.table(animals.map(({file,triangles,samples,maxMotionM,loopErrorM,errors})=>
  ({file,triangles,samples,maxMotionM,loopErrorM,errors:errors.join(', ')})))
if(!passed)process.exitCode=1
