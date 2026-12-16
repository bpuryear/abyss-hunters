// Run after exporting the three sugar kelp GLBs with models/atlantic/benthos.py.
// Measure the authored animation before mesh reduction and patrol shading.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

function minArea(indices,points){
  const triangle=new T.Triangle()
  let minimum=Infinity
  for(let i=0;i<indices.length;i+=3){
    triangle.setFromPointsAndIndices(points,indices[i],indices[i+1],indices[i+2])
    minimum=Math.min(minimum,triangle.getArea())
  }
  assert.ok(Number.isFinite(minimum)&&minimum>0,'Degenerate triangle')
  return minimum
}

async function inspect(name){
  const bytes=await readFile(new URL('../results/atlantic/'+name+'.glb',import.meta.url))
  const {scene,animations}=await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  scene.updateMatrixWorld(true)
  const box=new T.Box3(),normal=new T.Vector3(),delta=new T.Vector3()
  let minAreaM2=Infinity,minUvArea=Infinity,vertices=0,triangles=0
  const parts=['Mooring_stone','Holdfast_and_stipes','Saccharina_laminae']
  for(const part of parts){
    const mesh=scene.getObjectByName(part)
    assert.ok(mesh?.isMesh&&mesh.matrixWorld.equals(new T.Matrix4()),part)
    const {attributes,index,morphAttributes}=mesh.geometry
    const {position,uv}=attributes
    assert.equal(uv.count,position.count)
    assert.equal(attributes.normal.count,position.count)
    assert.equal(index.count%3,0)
    assert.ok(index.array.every(i=>i<position.count))
    assert.ok(uv.array.every(x=>x>=0&&x<=1))
    if(part!==parts[2])assert.ok(!morphAttributes.position)
    const rest=[],texture=[]
    for(let i=0;i<position.count;i++){
      rest.push(new T.Vector3().fromBufferAttribute(position,i))
      texture.push(new T.Vector3(uv.getX(i),uv.getY(i),0))
      assert.ok(Math.abs(normal.fromBufferAttribute(attributes.normal,i).length()-1)<1e-4)
    }
    vertices+=position.count
    triangles+=index.count/3
    minAreaM2=Math.min(minAreaM2,minArea(index.array,rest))
    minUvArea=Math.min(minUvArea,minArea(index.array,texture))
    box.union(new T.Box3().setFromPoints(rest))
  }
  const restSizeM=box.getSize(new T.Vector3()).toArray()
  assert.equal(box.min.y,0)
  assert.equal(animations.length,1)
  const [clip]=animations,[track]=clip.tracks
  const blades=scene.getObjectByName(parts[2])
  const {index,attributes,morphAttributes,morphTargetsRelative}=blades.geometry
  const {position}=attributes
  assert.equal(clip.duration,5)
  assert.equal(clip.tracks.length,1)
  assert.equal(track.name,blades.name+'.morphTargetInfluences')
  assert.ok(track.validate()&&morphTargetsRelative)
  assert.equal(track.getValueSize(),morphAttributes.position.length)
  assert.equal(track.getValueSize(),morphAttributes.normal.length)
  assert.equal(track.times.length,24*clip.duration+1)
  assert.ok(track.times.every((time,i)=>Math.abs(time-i/24)<1e-6),'Missing swell frame')
  assert.equal(track.times[0],0)
  assert.equal(track.times.at(-1),clip.duration)
  // Read the final key directly. An auto-looping mixer would replay frame
  // zero at five seconds, hiding any mismatch at the seam.
  const points=Array.from({length:position.count},()=>new T.Vector3())
  const opening=[],openingNormals=[],rest=points.map((_,i)=>new T.Vector3().fromBufferAttribute(position,i))
  let maxTravelM=0,maxStepM=0,loopGapM=0,normalGap=0,maxRadiusM=0
  for(let frame=0;frame<track.times.length;frame++){
    const weights=blades.morphTargetInfluences
    for(let j=0;j<weights.length;j++)weights[j]=track.values[frame*weights.length+j]
    for(const [i,point] of points.entries()){
      delta.copy(point)
      blades.getVertexPosition(i,point)
      if(!frame)opening.push(point.clone())
      else maxStepM=Math.max(maxStepM,point.distanceTo(delta))
      if(frame===track.times.length-1)loopGapM=Math.max(loopGapM,point.distanceTo(opening[i]))
      const travel=point.distanceTo(rest[i])
      if(rest[i].y<=.38)assert.ok(travel<1e-6,'Moving blade root')
      maxTravelM=Math.max(maxTravelM,travel)
      maxRadiusM=Math.max(maxRadiusM,point.length())
      box.expandByPoint(point)
      normal.fromBufferAttribute(attributes.normal,i)
      for(let j=0;j<weights.length;j++){
        normal.addScaledVector(delta.fromBufferAttribute(morphAttributes.normal[j],i),weights[j])
      }
      const length=normal.length()
      assert.ok(Number.isFinite(length)&&length>1e-6,'Invalid animated normal')
      if(!frame)openingNormals.push(normal.clone())
      if(frame===track.times.length-1)normalGap=Math.max(normalGap,normal.distanceTo(openingNormals[i]))
    }
    minAreaM2=Math.min(minAreaM2,minArea(index.array,points))
  }
  assert.ok(maxTravelM>0&&loopGapM<1e-6&&normalGap<1e-6&&maxStepM<maxTravelM,'Check the swell cycle')
  assert.ok(maxRadiusM<1.9&&box.min.y===0,'Check plant scale and origin')
  return {name,sha256:createHash('sha256').update(bytes).digest('hex'),vertices,triangles,
    restSizeM,sweptSizeM:box.getSize(new T.Vector3()).toArray(),maxRadiusM,
    minAreaM2,minUvArea,seconds:clip.duration,poses:track.times.length,maxTravelM,maxStepM,loopGapM,normalGap}
}

const plants=[]
for(const name of ['kelp','kelp_fan','kelp_spire'])plants.push(await inspect(name))
console.log(JSON.stringify({passed:true,plants},null,2))
