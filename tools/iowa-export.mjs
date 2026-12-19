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
import {batteryPose,secondaryPose,guardPose} from '../models/iowa-motion.js'

const output=resolve(process.argv[2]||'/tmp/iowa-blender')
const path=join(output,'Iowa-1987')
const script=fileURLToPath(new URL('./iowa-export.py',import.meta.url))
const model=historical(later[0][6],1987)
const {battery,secondaries,guards,poseBattery}=model.userData
const {geometry,material}=model.children[0]
assert(geometry.index && material.vertexColors)
const {position,normal,color}=geometry.attributes
const fps=24, duration=24
const groups=[
  {rigs:battery,prefix:'Turret',children:3,pose:batteryPose},
  {rigs:secondaries,prefix:'Twin',children:2,pose:secondaryPose},
  {rigs:guards,prefix:'Guard',children:1,pose:guardPose}
]
const frames=Array.from({length:duration*fps+1},(_,frame)=>groups.map(g=>g.pose(frame/fps)))

// Every input triangle must belong to exactly one rigid part. The remaining
// triangles stay in the hull, including the fixed barbettes.
const parts=[],assigned=new Array(position.count)
function part(name,parent,{pivot,ranges},angles){
  const corners=[]
  for(const [start,end] of ranges){
    assert(start>=0 && end<=position.count && start<end)
    for(let i=start;i<end;i++){
      assert.equal(assigned[i],undefined)
      assigned[i]=corners
    }
  }
  return {name,parent,pivot,corners,angles}
}
assert.equal(battery.length,3)
assert.equal(secondaries.length,6)
assert.equal(guards.length,4)
let mountNumber=0
for(const [group,{rigs,prefix,children}] of groups.entries()){
  rigs.forEach((turret,i)=>{
    mountNumber++
    const name=prefix+(i+1)
    const poses=frames.map(frame=>frame[group][i])
    parts.push(part(name,'Hull',turret,poses.map(p=>p.yaw)))
    assert.equal(turret.rifles.length,children)
    turret.rifles.forEach((rifle,j)=>{
      const child=prefix==='Guard'?'Cluster'+(i+1):'Rifle'+mountNumber+'_'+(j+1)
      parts.push(part(child,name,rifle,poses.map(p=>p.pitch[j])))
    })
  })
}
const corners=[]
for(let i=0;i<geometry.index.count;i+=3){
  const [a,b,c]=geometry.index.array.subarray(i,i+3)
  assert.equal(assigned[a],assigned[b])
  assert.equal(assigned[a],assigned[c])
  const owner=assigned[a]??corners
  owner.push(a,b,c)
}
assert(parts.every(part=>part.corners.length))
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
for(const {name,parent,corners} of parts){
  const node=scene.getObjectByName(name)
  if(parent) assert.equal(node.parent.name,parent)
  const {attributes,index}=node.geometry
  assert.equal(index.count,corners.length)
  for(const field of ['uv','normal','color']) assert.equal(attributes[field].count,attributes.position.count)
}
const got=new Vector3(),want=new Vector3()
let maxError=0,maxNormalError=0,maxPaintError=0
function compare(frame){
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
// A viewer that leaves the clip stopped should show the first pose too.
poseBattery(...frames[0])
compare(0)
action.play()
for(const [frame,pose] of frames.entries()){
  poseBattery(...pose)
  mixer.setTime(frame/fps)
  compare(frame)
}
console.log({triangles:geometry.index.count/3,frames:frames.length,maxError,maxNormalError,maxPaintError})
assert(maxError<1e-4 && maxNormalError<1e-3 && maxPaintError<1e-4)
