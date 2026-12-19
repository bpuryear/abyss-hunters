// node tools/invincible-export.mjs /tmp/invincible-blender   (Blender 4.3 on PATH)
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
import {sweep} from '../models/invincible-island.js'

const output=resolve(process.argv[2]||'/tmp/invincible-blender')
const flight=process.argv.includes('--flight')
const path=join(output,flight?'Invincible-Flight':'Invincible-1987')
const script=fileURLToPath(new URL('./invincible-export.py',import.meta.url))
const model=historical(later[0][5],1987)
const {aerials,launcher,craft,animateDeck}=model.userData
const {geometry,material}=model.children[0]
assert(!geometry.index && material.vertexColors)
const {position,normal,color}=geometry.attributes
const fps=24, duration=12
const frames=Array.from({length:duration*fps+1},(_,frame)=>frame/fps)

// Every input triangle must belong to exactly one rigid part. The remaining
// triangles stay in the hull, including the parked pennant.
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
assert.equal(aerials.length,2)
aerials.concat(launcher).forEach((rig,i)=>{
  parts.push(part(rig.name,'Hull',rig,frames.map(t=>sweep(t,i))))
})
// Optional bench take. Keep the carrier's normal clip parked. The flight
// rig separates shadows/chocks, which must stay on deck when a craft moves.
const rescue=flight&&model.userData.deckPiece('Rescue')
const local=new Int32Array(position.count).fill(-1)
function opening(t){
  const k=Math.min(1,Math.min(t,12-t)/2)
  return k*k*(3-2*k)
}
function phase(t){
  const k=Math.min(4,Math.max(0,Math.min(t,12-t)-2))
  const turns=k<1?k*k/2:k-.5
  return 2*Math.PI*(t<=6?turns:7-turns)
}
for(const rig of craft){
  const {name,pivot,ranges,rotors,contacts}=rig
  if(flight)parts.push(part(name+'Contacts','Hull',{pivot,ranges:contacts}))
  if(!flight||!rotors.length){
    parts.push(part(name,'Hull',rig))
    continue
  }
  const at=(x,y,z)=>[x+pivot[0],y+pivot[1],z+pivot[2]]
  const spans=kind=>rotors.filter(r=>r.kind===kind).map(r=>[r.start,r.end])
  const fixed=[]
  let offset=0
  for(const [a,b] of ranges){
    let start=a
    for(let i=a;i<b;i++)local[i]=offset++
    for(const r of rotors)if(a<=r.start&&r.end<=b){
      if(start<r.start)fixed.push([start,r.start])
      start=r.end
    }
    if(start<b)fixed.push([start,b])
  }
  parts.push(part(name,'Hull',{pivot,ranges:fixed}))
  parts.push(part('MainRotor',name,{pivot:at(0,4.6,0),ranges:spans('hub')},frames.map(phase)))
  let blade=0
  for(const r of rotors){
    if(r.kind==='hub')continue
    const anchor={pivot:at(r.x??0,r.y,r.z),ranges:[[r.start,r.end]]}
    if(r.kind==='tail'){
      parts.push({...part('TailRotor',name,anchor,frames.map(t=>4*phase(t))),axis:0})
    }else{
      parts.push(part('Blade'+(++blade),'MainRotor',anchor,frames.map(t=>r.angle*opening(t))))
    }
  }
}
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
  if(frame)animateDeck(pose,0,0,true,0)
  if(flight)rescue.userData.poseRotors(opening(pose),phase(pose))
  mixer.setTime(frame/fps)
  scene.updateMatrixWorld()
  for(const {name,parent,corners} of parts){
    if(frame && !parent) continue
    const {geometry:{index,attributes},matrixWorld}=scene.getObjectByName(name)
    for(let i=0;i<corners.length;i++){
      const j=index.getX(i),k=corners[i]
      got.fromBufferAttribute(attributes.position,j).applyMatrix4(matrixWorld)
      const id=local[k]
      if(id<0)want.fromBufferAttribute(position,k)
      else want.fromBufferAttribute(rescue.geometry.attributes.position,id).add(rescue.position)
      maxError=Math.max(maxError,got.distanceTo(want))
      got.fromBufferAttribute(attributes.normal,j).transformDirection(matrixWorld)
      if(id<0)want.fromBufferAttribute(normal,k)
      else want.fromBufferAttribute(rescue.geometry.attributes.normal,id)
      maxNormalError=Math.max(maxNormalError,got.distanceTo(want))
      if(!frame){
        got.fromBufferAttribute(attributes.color,j)
        maxPaintError=Math.max(maxPaintError,got.distanceTo(want.fromBufferAttribute(color,k)))
      }
    }
  }
}
console.log({triangles:position.count/3,frames:frames.length,maxError,maxNormalError,maxPaintError})
assert(maxError<1e-4 && maxNormalError<1e-3 && maxPaintError<1e-4)
