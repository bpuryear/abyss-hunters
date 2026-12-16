// node tools/deck-export.mjs /tmp/deck-assets  (Blender 4.3 on PATH)
// Metres. Game and GLB bow -Z, up +Y. Blender bow +Y, up +Z. Starboard +X.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const out=resolve(process.argv[2]||'/tmp/deck-assets')
const ids=process.argv.length>3?process.argv.slice(3):['C06','P5','P6'].filter(id=>
  historical(vesselFor({region:2},id),1987).userData.flyPennant)
const fps=24,last=48,clothCorners=144

function sample(id){
  const unit=vesselFor({region:2},id)
  const root=historical(unit,1987),fly=root.userData.flyPennant
  assert.equal(typeof fly,'function',id+' missing pennant')
  const {geometry,material}=root.children[0]
  assert.ok(!geometry.index && material.vertexColors)
  const attr=geometry.attributes,{position,normal,color}=attr
  fly(0,10,.25,0)
  const far=Math.min(position.count,geometry.drawRange.count)/3
  fly(0,10,.25)
  // atlas1987.py splits the final double-sided cloth from the fixed hull.
  const split=position.count-clothCorners
  const hull=a=>a.array.subarray(0,split*3)
  const fixed=[hull(position).slice(),hull(normal).slice()]
  const frames=[]
  for(let i=0;i<=last;i++){
    fly(i/fps,10,.25)
    assert.deepEqual(hull(position),fixed[0])
    assert.deepEqual(hull(normal),fixed[1])
    frames.push([...position.array.subarray(split*3)])
  }
  assert.notDeepEqual(frames[0],frames[1])
  assert.deepEqual(frames.at(-1),frames[0])
  const data={name:unit.name,roughness:material.roughness,frames,
    position:[...position.array],normal:[...normal.array],color:[...color.array]}
  return {id,data,attr,split,far}
}

async function verify({id,data,attr,split,far}){
  const file=readFileSync(join(out,id+'.glb'))
  assert.equal(file.toString('ascii',0,4),'glTF')
  assert.equal(file.readUInt32LE(4),2)
  assert.equal(file.readUInt32LE(8),file.length)
  const {scene,animations}=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')
  assert.equal(animations.length,1)
  assert.equal(animations[0].duration,last/fps)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  mixer.update(0)
  scene.updateMatrixWorld(true)
  const v=new Vector3(),errors={position:0,normal:0,color:0}
  let flag,corners=0
  scene.traverse(o=>{
    if(!o.isMesh)return
    const {attributes,index}=o.geometry
    const cloth=!!o.morphTargetInfluences
    if(cloth)flag=o
    assert.equal(index.count,cloth?clothCorners:split,id+' changed corner count. Check for duplicate or collapsed faces')
    assert.equal(attributes.uv.count,attributes.position.count)
    assert.ok(attributes.uv.array.every(Number.isFinite))
    assert.ok(o.material.vertexColors)
    assert.ok(Math.abs(o.material.roughness-data.roughness)<.001)
    const normalMatrix=new Matrix3().getNormalMatrix(o.matrixWorld)
    for(const [i,j] of index.array.entries()){
      const k=cloth?split+i:i
      for(const key of Object.keys(errors)){
        v.fromBufferAttribute(attributes[key],j)
        if(key==='position')v.applyMatrix4(o.matrixWorld)
        if(key==='normal')v.applyMatrix3(normalMatrix)
        for(let c=0;c<3;c++)errors[key]=Math.max(errors[key],Math.abs(v.getComponent(c)-attr[key].getComponent(k,c)))
      }
    }
    corners+=index.count
  })
  assert.equal(corners,attr.position.count)
  for(const [key,error] of Object.entries(errors))assert.ok(error<.001,id+' '+key+' drift '+error)
  assert.ok(flag)
  let clothError=0
  for(const [i,frame] of data.frames.entries()){
    mixer.setTime(i/fps)
    for(const [k,j] of flag.geometry.index.array.entries()){
      flag.getVertexPosition(j,v).applyMatrix4(flag.matrixWorld)
      for(let c=0;c<3;c++)clothError=Math.max(clothError,Math.abs(v.getComponent(c)-frame[3*k+c]))
    }
    assert.ok(clothError<.0001,id+' pennant drift at frame '+i)
  }
  const bytes=Object.values(attr).reduce((sum,a)=>sum+a.array.byteLength,0)
  console.log(JSON.stringify({id,triangles:corners/3,far,bytes,glbBytes:file.length,errors,clothError,samples:data.frames.length}))
}

mkdirSync(out,{recursive:true})
const scratch=mkdtempSync(join(tmpdir(),'deck-export-'))
try{
  const models=ids.map(sample)
  for(const {id,data} of models)writeFileSync(join(scratch,id+'.json'),JSON.stringify(data))
  const script=fileURLToPath(new URL('./atlas1987.py',import.meta.url))
  execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
    '--python',script,'--',scratch,out,...ids],{stdio:['ignore',2,2]})
  for(const model of models)await verify(model)
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
