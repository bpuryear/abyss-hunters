// node tools/mast-export.mjs /tmp/mast-blender  (Blender 4.3 on PATH)
// GLB and game: bow -Z, up +Y. Blender: bow +Y, up +Z. One unit per metre.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,Quaternion,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {regions,vesselFor} from '../regions.js'

const output=resolve(process.argv[2]||'/tmp/mast-blender')
const script=fileURLToPath(new URL('./mast-export.py',import.meta.url))

function sample({year},region){
  const unit=vesselFor({region},'Sable')
  const root=historical(unit,year,true,true)
  const socket=root.getObjectByName('MastLens')
  const {geometry,material}=root.children[0]
  assert(!geometry.index && material.vertexColors)
  const {position,normal,color}=geometry.attributes
  const lens=[]
  function pose(fraction){
    root.userData.setMast(fraction)
    lens.push(socket.getWorldPosition(new Vector3()).toArray())
    return [...position.array]
  }
  const rest=pose(0),raised=pose(1)
  const lift=lens[1][1]-lens[0][1]
  assert(lift>0 && lens[0][0]===lens[1][0] && lens[0][2]===lens[1][2])
  let moving=0
  for(let i=0;i<rest.length;i++){
    if(rest[i]===raised[i]) continue
    assert(i%3===1 && Math.abs(raised[i]-rest[i]-lift)<1e-5)
    moving++
  }
  assert(moving>0)
  const name=unit.name+' '+year
  return {root,id:name.replaceAll(' ','-'),data:{name,rest,raised,lens,
    normal:[...normal.array],color:[...color.array],roughness:material.roughness}}
}

async function check({root,id}){
  const buffer=Uint8Array.from(readFileSync(join(output,id+'.glb'))).buffer
  const {scene,animations}=await new GLTFLoader().parseAsync(buffer,'')
  assert.equal(animations.length,1)
  assert.equal(animations[0].duration,4)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  const lens=scene.getObjectByName('MastLens')
  const hull=lens.parent
  const {index,attributes}=hull.geometry
  const original=root.children[0].geometry.attributes.position
  assert.equal(index.count,original.count)
  for(const field of ['uv','normal','color']) assert.equal(attributes[field].count,attributes.position.count)
  const got=new Vector3(),want=new Vector3()
  let maxError=0
  for(const t of [0,.5,1,1.5,2,2.5,3,3.5,3.99]){
    root.userData.setMast(1-Math.abs(t/2-1))
    mixer.setTime(t)
    lens.getWorldPosition(got)
    root.getObjectByName('MastLens').getWorldPosition(want)
    assert(got.distanceTo(want)<1e-5)
    assert(lens.getWorldQuaternion(new Quaternion()).angleTo(new Quaternion())<1e-5)
    // Blender keeps the input triangle order and reindexes corners across seams.
    for(let i=0;i<index.count;i++){
      hull.getVertexPosition(index.getX(i),got).applyMatrix4(hull.matrixWorld)
      maxError=Math.max(maxError,got.distanceTo(want.fromBufferAttribute(original,i)))
    }
  }
  assert(maxError<1e-5,id+' vertex deviation '+maxError)
  console.log(id,index.count/3,'triangles, max error (m)',maxError)
}

const fleet=regions.map(sample)
mkdirSync(output,{recursive:true})
const scratch=mkdtempSync(join(tmpdir(),'mast-export-'))
try{
  for(const {id,data} of fleet) writeFileSync(join(scratch,id+'.json'),JSON.stringify(data))
  execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','-P',script,
    '--',scratch,output,...fleet.map(({id})=>id)],{stdio:'inherit'})
  for(const boat of fleet) await check(boat)
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
