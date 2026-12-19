// node tools/kelda-export.mjs /tmp/kelda-blender   (Blender 4.3 on PATH)
// Metres. Game and GLB bow -Z, up +Y. Blender bow +Y, up +Z.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const output=resolve(process.argv[2]||'/tmp/kelda-blender')
const script=fileURLToPath(new URL('./kelda-export.py',import.meta.url))
const model=historical(vesselFor({region:2},'C05'),1987)
const {keldaRig,animateDeck}=model.userData
const {geometry,material}=model.children[0]
const {position,normal,color}=geometry.attributes
const {roughness,metalness}=material
const fps=24,duration=8
const times=Array.from({length:duration*fps+1},(_,frame)=>frame/fps)
assert(keldaRig.length && geometry.index && material.vertexColors)

// Save the neutral mesh before switching draw ranges or sampling motion.
const rest={position:[...position.array],normal:[...normal.array],color:[...color.array]}
const owner=new Uint16Array(position.count)
keldaRig.forEach(({start,end},i)=>{
  assert(start>=0 && start<end && end<=position.count)
  for(let j=start;j<end;j++){
    assert.equal(owner[j],0)
    owner[j]=i+1
  }
})

function split(){
  const parts=[{name:'Hull',pivot:[0,0,0],corners:[]}]
  for(const {name,pivot,axis,angle} of keldaRig)
    parts.push({name,pivot,axis,angles:times.map(t=>angle(t)),corners:[]})
  const {start,count}=geometry.drawRange
  const index=geometry.index.array
  assert(count%3===0 && start+count<=index.length)
  for(let i=start;i<start+count;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    assert(owner[a]===owner[b] && owner[a]===owner[c])
    parts[owner[a]].corners.push(a,b,c)
  }
  for(const part of parts) assert(part.corners.length,part.name)
  return parts
}

const full=split()
animateDeck(0,12,.5,false,0)
const far=split()
assert(far[0].corners.length<full[0].corners.length)
for(let i=1;i<full.length;i++) assert.deepEqual(full[i].corners,far[i].corners)
mkdirSync(output,{recursive:true})
await bake('C05',full)
await bake('C05-LOD1',far)

async function bake(filename,parts){
  const path=join(output,filename)
  execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','-P',script,'--',path],{
    stdio:['pipe','inherit','inherit'],
    input:JSON.stringify({fps,parts,roughness,metalness,...rest})
  })

  // Blender welds and reindexes points. Compare corners in triangle order.
  const buffer=Uint8Array.from(readFileSync(path+'.glb')).buffer
  const {scene,animations}=await new GLTFLoader().parseAsync(buffer,'')
  assert.equal(animations.length,1)
  assert.equal(animations[0].duration,duration)
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(animations[0]).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  for(const {name,corners} of parts){
    const node=scene.getObjectByName(name)
    if(name!=='Hull') assert.equal(node.parent.name,'Hull')
    const {attributes,index}=node.geometry
    assert.equal(index.count,corners.length)
    for(const field of ['uv','normal','color']) assert.equal(attributes[field].count,attributes.position.count)
    assert(attributes.uv.array.every(Number.isFinite))
  }
  const got=new Vector3(),want=new Vector3()
  let maxError=0,maxNormalError=0,maxPaintError=0
  for(const t of times){
    // The game holds distant gear at frame zero. Both editable rigs retain
    // the full cycle, so use the moving reference for both checks.
    animateDeck(t,12,.5,true,0)
    mixer.setTime(t)
    scene.updateMatrixWorld()
    for(const {name,corners} of parts){
      if(t && name==='Hull') continue
      const {geometry:{index,attributes},matrixWorld}=scene.getObjectByName(name)
      for(let i=0;i<corners.length;i++){
        const j=index.getX(i),k=corners[i]
        got.fromBufferAttribute(attributes.position,j).applyMatrix4(matrixWorld)
        maxError=Math.max(maxError,got.distanceTo(want.fromBufferAttribute(position,k)))
        got.fromBufferAttribute(attributes.normal,j).transformDirection(matrixWorld)
        maxNormalError=Math.max(maxNormalError,got.distanceTo(want.fromBufferAttribute(normal,k)))
        if(!t){
          got.fromBufferAttribute(attributes.color,j)
          maxPaintError=Math.max(maxPaintError,got.distanceTo(want.fromBufferAttribute(color,k)))
        }
      }
    }
  }
  const triangles=parts.reduce((sum,p)=>sum+p.corners.length/3,0)
  console.log({path,triangles,frames:times.length,maxError,maxNormalError,maxPaintError})
  assert(maxError<1e-4 && maxNormalError<1e-3 && maxPaintError<1e-4)
}
