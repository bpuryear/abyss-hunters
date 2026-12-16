// node tools/pelagic/check.mjs — inspect exported positions in metres, including the loop endpoint.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {AnimationMixer,Box3,LoopOnce,REVISION,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const dir=new URL('../../results/pelagic/',import.meta.url)
const lengths={minke:8,basking:6.8,mola:1.65,bluefin:2.35}
const limits={lengthTolerance:.12,minMotionM:.001,maxSeamM:.00001,minAreaM2:1e-14}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const round=n=>Number(n.toPrecision(7))
const xyz=p=>p.toArray().map(round)
const bounds=box=>({min:xyz(box.min),max:xyz(box.max)})

function part(mesh){
  const {attributes,index}=mesh.geometry
  const {position,normal,uv,color,skinIndex,skinWeight}=attributes
  const n=position.count,name=mesh.name
  assert(n>0&&position.itemSize===3,name+' missing positions')
  assert(normal?.count===n&&normal.itemSize===3,name+' missing normals')
  assert(uv?.count===n&&uv.itemSize===2,name+' missing UVs')
  const v=new Vector3()
  for(let i=0;i<n;i++){
    assert(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<.001,name+' invalid normal '+i)
    assert(Number.isFinite(uv.getX(i))&&Number.isFinite(uv.getY(i)),name+' invalid UV '+i)
    if(mesh.isSkinnedMesh){
      let sum=0
      for(let j=0;j<4;j++){
        const weight=skinWeight.getComponent(i,j)
        assert(weight>=0&&(!weight||mesh.skeleton.bones[skinIndex.getComponent(i,j)]),name+' bad joint '+i)
        sum+=weight
      }
      assert(Math.abs(sum-1)<.001,name+' invalid weight sum '+i)
    }
  }
  const indices=index?.array??Uint32Array.from({length:n},(_,i)=>i)
  assert(indices.length&&indices.length%3===0&&indices.every(i=>i<n),name+' malformed triangles')
  let collapsedUVs=0
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const u=uv.getX(a),w=uv.getY(a)
    if((uv.getX(b)-u)*(uv.getY(c)-w)===(uv.getX(c)-u)*(uv.getY(b)-w))collapsedUVs++
  }
  return {mesh,indices,points:Array.from({length:n},()=>new Vector3()),collapsedUVs,colours:color?.count??0}
}

function sample(scene,parts){
  scene.updateMatrixWorld(true)
  const box=new Box3(),ab=new Vector3(),ac=new Vector3()
  let displacement=0,minArea=Infinity,collapsed=0
  for(const {mesh,points,indices,start} of parts){
    for(let i=0;i<points.length;i++){
      // getVertexPosition evaluates both morphs and skinning before the rigid transform.
      const p=mesh.getVertexPosition(i,points[i]).applyMatrix4(mesh.matrixWorld)
      if(!Number.isFinite(p.lengthSq()))throw Error(mesh.name+' non-finite position '+i)
      box.expandByPoint(p)
      if(start)displacement=Math.max(displacement,p.distanceTo(start[i]))
    }
    for(let i=0;i<indices.length;i+=3){
      const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]]
      const area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()/2
      if(area<=limits.minAreaM2)collapsed++
      minArea=Math.min(minArea,area)
    }
  }
  return {box,displacement,minArea,collapsed}
}

async function inspect(id,length){
  const file=id+'.glb'
  const glb=await readFile(new URL(file,dir)),blend=await readFile(new URL(id+'.blend',dir))
  assert(blend.length>0,'empty Blender file')
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'')
  const parts=[]
  scene.traverse(m=>{if(m.isMesh)parts.push(part(m))})
  assert(parts.length,'no meshes')
  assert.equal(animations.length,1,'expected one swim loop')
  const [clip]=animations
  assert(clip.validate()&&clip.tracks.length&&Number.isFinite(clip.duration)&&clip.duration>0,'invalid clip')
  const rest=sample(scene,parts),size=rest.box.getSize(new Vector3())
  const mixer=new AnimationMixer(scene)
  // Clamp instead of wrapping so the last sample reveals a discontinuity.
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const times=new Set(Array.from({length:33},(_,i)=>i*clip.duration/32))
  for(const track of clip.tracks)for(const t of track.times)times.add(t)
  const swept=new Box3()
  let minAreaM2=rest.minArea,maxCollapsedTriangles=rest.collapsed,maxMotionM=0,seamM=0
  for(const t of [...times].sort((a,b)=>a-b)){
    mixer.setTime(t)
    const frame=sample(scene,parts)
    if(t===0)for(const p of parts)p.start=p.points.map(v=>v.clone())
    if(t===clip.duration)seamM=frame.displacement
    maxMotionM=Math.max(maxMotionM,frame.displacement)
    minAreaM2=Math.min(minAreaM2,frame.minArea)
    maxCollapsedTriangles=Math.max(maxCollapsedTriangles,frame.collapsed)
    swept.union(frame.box)
  }
  const collapsedUVs=parts.reduce((sum,p)=>sum+p.collapsedUVs,0)
  const errors=[]
  if(Math.abs(size.z/length-1)>limits.lengthTolerance)errors.push('unexpected Z length')
  if(maxMotionM<limits.minMotionM||maxMotionM>length)errors.push('unexpected displacement')
  if(seamM>limits.maxSeamM)errors.push('open loop')
  if(maxCollapsedTriangles)errors.push('collapsed triangles')
  if(collapsedUVs)errors.push('collapsed UVs')
  return {id,file,sha256:digest(glb),blendSha256:digest(blend),bytes:glb.length,meshes:parts.length,
    triangles:parts.reduce((sum,p)=>sum+p.indices.length/3,0),vertices:parts.reduce((sum,p)=>sum+p.points.length,0),
    colourVertices:parts.reduce((sum,p)=>sum+p.colours,0),targetLengthM:length,restSizeM:xyz(size),
    restBoundsM:bounds(rest.box),sweptBoundsM:bounds(swept),clip:clip.name,durationS:round(clip.duration),
    samples:times.size,maxMotionM:round(maxMotionM),seamM:round(seamM),minAreaM2:round(minAreaM2),
    maxCollapsedTriangles,collapsedUVs,errors}
}

const animals=[]
for(const [id,length] of Object.entries(lengths)){
  try{animals.push(await inspect(id,length))}
  catch(error){animals.push({id,errors:[error.message]})}
}
const passed=animals.every(a=>!a.errors.length)
const report={passed,threeRevision:REVISION,sampling:'33 uniform times plus every authored key',limits,animals}
await mkdir(dir,{recursive:true})
await writeFile(new URL('checks.json',dir),JSON.stringify(report,null,2)+'\n')
console.table(animals.map(({id,triangles,samples,maxMotionM,seamM,errors})=>
  ({id,triangles,samples,maxMotionM,seamM,errors:errors.join(', ')})))
if(!passed)process.exitCode=1
