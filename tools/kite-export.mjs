// node tools/kite-export.mjs /tmp/kite [--far]  (Blender 4.3 on PATH)
// Export the three painted solids. Blur and downwash are runtime effects.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {navalKite} from '../models/naval-kite.js'

const args=process.argv.slice(2)
const near=!args.includes('--far')
const output=resolve(args.find(arg=>arg!=='--far')||'/tmp/kite')
const path=join(output,near?'Kite':'Kite-far')
const fps=48,duration=2
const times=Array.from({length:fps*duration+1},(_,frame)=>frame/fps)
const kite=navalKite()
const {airframe,upper,lower,sample}=kite.userData
const meshes={Hull:airframe,Upper:upper,Lower:lower}
sample(0,0,near)
kite.updateMatrixWorld()

// The shared Blender importer expects absolute rest coordinates and pivots.
// Keep the same triangle order within each part for the indexed GLB comparison.
const position=[],normal=[],color=[],parts=[]
const point=new Vector3()
function visibleCount(geometry){
  assert.equal(geometry.drawRange.start,0)
  return Math.min(geometry.drawRange.count,geometry.attributes.position.count)
}
for(const [name,mesh] of Object.entries(meshes)){
  const {geometry,material,matrixWorld}=mesh
  const attributes=geometry.attributes
  assert(!geometry.index && material.vertexColors)
  const pivot=mesh===airframe?[0,0,0]:point.setFromMatrixPosition(matrixWorld).toArray()
  const corners=[]
  for(let i=0;i<visibleCount(geometry);i++){
    corners.push(position.length/3)
    point.fromBufferAttribute(attributes.position,i).applyMatrix4(matrixWorld).toArray(position,position.length)
    point.fromBufferAttribute(attributes.normal,i).transformDirection(matrixWorld).toArray(normal,normal.length)
    point.fromBufferAttribute(attributes.color,i).toArray(color,color.length)
  }
  const part={name,pivot,corners}
  if(mesh!==airframe){
    part.parent='Hull'
    part.angles=times.map(t=>t*8*Math.PI*(mesh===upper?1:-1))
  }
  parts.push(part)
}

mkdirSync(output,{recursive:true})
const script=name=>fileURLToPath(new URL(name,import.meta.url))
execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','-P',script('./iowa-export.py'),'--',path],{
  stdio:['pipe','inherit','inherit'],
  input:JSON.stringify({fps,parts,roughness:airframe.material.roughness,position,normal,color})
})
execFileSync('blender',['-b',path+'.blend','--python-exit-code','1','-P',script('./kite-clearance.py')],{stdio:'inherit'})

const buffer=Uint8Array.from(readFileSync(path+'.glb')).buffer
const {scene,animations}=await new GLTFLoader().parseAsync(buffer,'')
assert.equal(animations.length,1)
assert.equal(animations[0].duration,duration)
const mixer=new AnimationMixer(scene)
const action=mixer.clipAction(animations[0]).setLoop(LoopOnce,1)
action.clampWhenFinished=true
action.play()
const got=new Vector3(),want=new Vector3()
let maxError=0,maxNormalError=0,maxPaintError=0
for(const t of times){
  sample(t,0,near)
  kite.updateMatrixWorld()
  mixer.setTime(t)
  scene.updateMatrixWorld()
  for(const {name,parent,corners} of parts){
    const mesh=meshes[name],node=scene.getObjectByName(name)
    if(parent) assert.equal(node.parent.name,parent)
    const {attributes,index}=node.geometry
    const source=mesh.geometry.attributes
    assert.equal(index.count,corners.length)
    assert.equal(index.count,visibleCount(mesh.geometry))
    for(const field of ['uv','normal','color']) assert.equal(attributes[field].count,attributes.position.count)
    for(let i=0;i<index.count;i++){
      const j=index.getX(i)
      got.fromBufferAttribute(attributes.position,j).applyMatrix4(node.matrixWorld)
      want.fromBufferAttribute(source.position,i).applyMatrix4(mesh.matrixWorld)
      maxError=Math.max(maxError,got.distanceTo(want))
      got.fromBufferAttribute(attributes.normal,j).transformDirection(node.matrixWorld)
      want.fromBufferAttribute(source.normal,i).transformDirection(mesh.matrixWorld)
      maxNormalError=Math.max(maxNormalError,got.distanceTo(want))
      got.fromBufferAttribute(attributes.color,j)
      want.fromBufferAttribute(source.color,i)
      maxPaintError=Math.max(maxPaintError,got.distanceTo(want))
    }
  }
}
console.log({path,triangles:position.length/9,frames:times.length,maxError,maxNormalError,maxPaintError})
assert(maxError<1e-4 && maxNormalError<1e-3 && maxPaintError<1e-4)
