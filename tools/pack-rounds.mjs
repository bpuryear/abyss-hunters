// node tools/pack-rounds.mjs path/to/exported/models
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {join} from 'node:path'
import {AnimationMixer,LoopOnce,Mesh,Quaternion,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {decode,unpack} from '../models/packed.js'
import {packMesh} from './pack-mesh.mjs'

function packPart(mesh,errors){
  const {name,geometry,material}=mesh
  assert(mesh.isMesh&&!mesh.isSkinnedMesh&&material.vertexColors&&!mesh.children.length,name)
  assert(!Object.values(material).some(value=>value?.isTexture),name)
  // A fresh identity transform keeps vertices relative to the joint, even
  // when Blender exported the object in its stowed pose.
  const {binary,vertices,triangles}=packMesh(new Mesh(geometry,material))
  const part={name,vertices,triangles,data:gzipSync(binary,{level:9}).toString('base64'),pivot:mesh.position.toArray()}
  const restored=unpack(part,gunzipSync(decode(part.data)).buffer)
  assert(restored.index.array.every((v,i)=>v===geometry.index.getX(i)),name)
  const tint=material.color.toArray()
  for(const attr of ['position','normal','color']){
    const before=geometry.attributes[attr],after=restored.attributes[attr]
    for(let i=0;i<vertices;i++){
      for(let j=0;j<3;j++){
        const expected=before.getComponent(i,j)*(attr==='color'?tint[j]:1)
        errors[attr]=Math.max(errors[attr],Math.abs(expected-after.getComponent(i,j)))
      }
    }
  }
  assert(errors.position===0&&errors.normal<2e-5&&errors.color<8e-6,name+' failed round trip')
  return part
}

function checkMotion(scene,animations,parts,frames){
  const mixer=new AnimationMixer(scene)
  for(const clip of animations){
    const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
    action.clampWhenFinished=true
    action.play()
  }
  const y=new Vector3(0,1,0),minusZ=new Vector3(0,0,-1),unit=new Vector3(1,1,1)
  let maxRadians=0
  const joints=parts.map(({name,pivot})=>{
    const mesh=scene.getObjectByName(name)
    if(name!=='Shell'){
      const tracks=animations.flatMap(clip=>clip.tracks).filter(t=>t.name===name+'.quaternion')
      assert.equal(tracks.length,1,name)
      const {times}=tracks[0]
      assert(times[0]===0&&Math.abs(times.at(-1)-frames/24)<1e-6,name+' keyframe range')
    }
    return {name,mesh,origin:new Vector3(...pivot)}
  })
  // Sample both the 24 fps keys and the interpolated half frames.
  for(let i=0;i<=frames*2;i++){
    mixer.setTime(i/48)
    const t=i/(frames*2)
    const degrees={Shell:0,Rotor:360*t,Port:58*(1-t),Starboard:-58*(1-t)}
    for(const {name,mesh,origin} of joints){
      const expected=new Quaternion().setFromAxisAngle(name==='Rotor'?minusZ:y,degrees[name]*Math.PI/180)
      const error=expected.angleTo(mesh.quaternion.clone().normalize())
      assert(error<1e-5,name+' at frame '+i/2+' differs by '+error+' rad')
      assert(mesh.position.distanceTo(origin)<1e-6&&mesh.scale.distanceTo(unit)<1e-6,name)
      maxRadians=Math.max(maxRadians,error)
    }
  }
  return maxRadians
}

const rounds={},report={}
for(const [key,file,names,frames] of [
  ['torpedo','Torpedo.glb',['Shell','Rotor'],48],
  ['vls','Vertical.glb',['Shell','Port','Starboard'],24]
]){
  const bytes=readFileSync(join(process.argv[2],file))
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.deepEqual(scene.children.map(o=>o.name).sort(),[...names].sort(),file)
  const errors={position:0,normal:0,color:0}
  const parts=rounds[key]=names.map(name=>packPart(scene.getObjectByName(name),errors))
  errors.radians=checkMotion(scene,animations,parts,frames)
  report[key]={glbBytes:bytes.length,samples:frames*2+1,errors,
    parts:parts.map(({name,vertices,triangles})=>({name,vertices,triangles}))}
}
const output='models/rounds.json',json=JSON.stringify(rounds,null,1)+'\n'
writeFileSync(output,json)
report.jsonBytes=statSync(output).size
assert.equal(report.jsonBytes,Buffer.byteLength(json))
console.log(JSON.stringify(report))
