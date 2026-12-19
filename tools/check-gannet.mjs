import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
// node tools/check-gannet.mjs results/gannet/soar.glb
const file=fs.readFileSync(process.argv[2])
const {scene,animations:[clip]}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
const mixer=new T.AnimationMixer(scene)
mixer.clipAction(clip).play()
const meshes=[]
scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
assert.ok(meshes.length>0&&meshes.every(m=>m.skeleton.bones.length===7))
assert.ok(Math.abs(clip.duration-7.2)<.0001)
let worst=0,peak=0,bottom=1
const v=new T.Vector3(),target=new T.Vector3()
for(let f=0;f<=432;f++){
 mixer.setTime(f/60)
 scene.updateMatrixWorld(true)
 let error=0
 const t=(f-216)/60, p=T.MathUtils.clamp(2*Math.cos(.87*t)-.5,0,1), power=p*p*(3-2*p)
 const lift=power*Math.sin(6*Math.PI*t),lag=power*Math.cos(6*Math.PI*t)
 const turns=[[.535,.05,.18*lift-.33*lag],[.26,.043,.12*lift-.10*lag],[.078,.012,.38*lift]]
 for(const mesh of meshes){
   const attr=mesh.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
     target.fromBufferAttribute(attr,i)
     const x=Math.abs(target.x),side=Math.sign(target.x)
     if(x>.09)for(const [cx,cy,a] of turns)if(x>cx){
       const dx=target.x-cx*side,dy=target.y-cy
       target.x=cx*side+dx*Math.cos(a)-dy*Math.sin(a)*side
       target.y=cy+dx*Math.sin(a)*side+dy*Math.cos(a)
     }
     target.y-=.016*lift
     mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld)
     error=Math.max(error,target.distanceTo(v))
     peak=Math.max(peak,v.y)
     bottom=Math.min(bottom,v.y)
   }
 }
 worst=Math.max(error,worst)
}
assert.ok(worst<.00001&&peak>.4&&bottom<-.4)
console.log({worst,peak,bottom})
