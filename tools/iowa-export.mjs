// node tools/iowa-export.mjs /tmp/iowa-blender   (Blender 4.3 on PATH)
// Metres. Game and GLB bow -Z, up +Y. Blender bow +Y, up +Z.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {later} from '../fleet-late.js'
import {batteryPose,secondaryPose} from '../models/iowa-motion.js'

const output=resolve(process.argv[2]||'/tmp/iowa-blender')
const path=join(output,'Iowa-1987')
const script=fileURLToPath(new URL('./iowa-export.py',import.meta.url))
const model=historical(later[0][6],1987)
const {battery,secondaries,poseBattery}=model.userData
const {geometry,material}=model.children[0]
assert(!geometry.index && material.vertexColors)
const {position,normal,color}=geometry.attributes
const fps=24, duration=24
const frames=Array.from({length:duration*fps+1},(_,frame)=>batteryPose(frame/fps).concat(secondaryPose(frame/fps)))

// Every input triangle must belong to exactly one rigid part. The remaining
// triangles stay in the hull, including the fixed barbettes.
const parts=[],assigned=new Uint8Array(position.count)
function part(name,parent,{pivot,ranges},angles){
  const corners=[]
  for(const [start,end] of ranges){
    assert(start>=0 && end<=position.count && start%3===0 && end%3===0 && start<end)
    for(let i=start;i<end;i++){
      assert.equal(assigned[i],0)
      assigned[i]=1
      corners.push(i)
    }
  }
  assert(corners.length)
  return {name,parent,pivot,corners,angles}
}
assert.equal(battery.length,3)
assert.equal(secondaries.length,6)
battery.concat(secondaries).forEach((turret,i)=>{
  const name=i<3?'Turret'+(i+1):'Twin'+(i-2)
  parts.push(part(name,'Hull',turret,frames.map(frame=>frame[i].yaw)))
  assert.equal(turret.rifles.length,i<3?3:2)
  turret.rifles.forEach((rifle,j)=>{
    parts.push(part('Rifle'+(i+1)+'_'+(j+1),name,rifle,frames.map(frame=>frame[i].pitch[j])))
  })
})
const corners=[]
assigned.forEach((used,i)=>{if(!used) corners.push(i)})
parts.unshift({name:'Hull',pivot:[0,0,0],corners})

mkdirSync(output,{recursive:true})
execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','-P',script,'--',path],{
  stdio:['pipe','inherit','inherit'],
  input:JSON.stringify({fps,parts,roughness:material.roughness,position:[...position.array],
    color:[...color.array],normal:[...normal.array]})
})

// Reload the exported animation. Blender reindexes the corners across seams
// but preserves triangle order within each material.
const buffer=Uint8Array.from(readFileSync(path+'.glb')).buffer
const {scene,animations}=await new GLTFLoader().parseAsync(buffer,'')
assert.equal(animations.length,1)
assert.equal(animations[0].duration,duration)
const mixer=new AnimationMixer(scene)
const action=mixer.clipAction(animations[0]).setLoop(LoopOnce,1)
action.clampWhenFinished=true
action.play()
for(const {name,parent,corners} of parts){
  const node=scene.getObjectByName(name)
  if(parent) assert.equal(node.parent.name,parent)
  const {attributes,index}=node.geometry
  assert.equal(index.count,corners.length)
  for(const field of ['uv','normal','color']) assert.equal(attributes[field].count,attributes.position.count)
}
const got=new Vector3(),want=new Vector3()
let maxError=0,maxNormalError=0,maxPaintError=0
for(const [frame,pose] of frames.entries()){
  poseBattery(pose.slice(0,3),pose.slice(3))
  mixer.setTime(frame/fps)
  scene.updateMatrixWorld()
  for(const {name,parent,corners} of parts){
    if(frame && !parent) continue
    const {geometry:{index,attributes},matrixWorld}=scene.getObjectByName(name)
    for(let i=0;i<corners.length;i++){
      const j=index.getX(i),k=corners[i]
      got.fromBufferAttribute(attributes.position,j).applyMatrix4(matrixWorld)
      maxError=Math.max(maxError,got.distanceTo(want.fromBufferAttribute(position,k)))
      got.fromBufferAttribute(attributes.normal,j).transformDirection(matrixWorld)
      maxNormalError=Math.max(maxNormalError,got.distanceTo(want.fromBufferAttribute(normal,k)))
      if(!frame){
        got.fromBufferAttribute(attributes.color,j)
        maxPaintError=Math.max(maxPaintError,got.distanceTo(want.fromBufferAttribute(color,k)))
      }
    }
  }
}
console.log({triangles:position.count/3,frames:frames.length,maxError,maxNormalError,maxPaintError})
assert(maxError<1e-4 && maxNormalError<1e-3 && maxPaintError<1e-4)
