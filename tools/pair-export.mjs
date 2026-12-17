// node tools/pair-export.mjs /tmp/pair-assets  (Blender 4.3 on PATH)
// Metres. Game and GLB bow -Z, up +Y. Blender bow +Y, up +Z. Starboard +X.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,LoopOnce,Matrix3,Matrix4,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {patrolContact} from '../historical.js'
import {vesselFor} from '../regions.js'

const out=resolve(process.argv[2]||'/tmp/pair-assets')
const ids=['C04','P9']
const fps=24,last=48

function sample(id){
  const unit=vesselFor({region:2},id)
  const root=patrolContact(unit,1987)
  const {geometry,material}=root.children[0]
  assert.ok(material.vertexColors)
  const {index,drawRange,attributes}=geometry
  const full=attributes.position.count
  assert.deepEqual(drawRange,{start:0,count:full})
  assert.ok(index.array.subarray(0,full).every((k,i)=>k===i))
  const pivots=id==='C04'?{Screw:[0,0,51.72]}:{Port:[-2.35,-1.35,42.1],Starboard:[2.35,-1.35,42.1]}
  const rotors=Object.keys(pivots).map(name=>root.getObjectByName(name))
  for(const rotor of rotors){
    assert.ok(rotor?.isMesh&&rotor.parent===root.children[0])
    assert.ok(!rotor.geometry.index&&rotor.material.vertexColors)
    assert.deepEqual(rotor.position.toArray(),pivots[rotor.name])
    assert.ok(rotor.rotation.z===0)
    assert.equal(rotor.material.roughness,.47)
    assert.equal(rotor.material.metalness,.38)
  }
  // Check handedness from the running rig at nine knots.
  root.userData.spinScrew(0,9,0,1)
  root.userData.spinScrew(.25,9,0,1)
  const screws=rotors.map(({name,rotation,geometry,material})=>{
    const direction=name==='Starboard'?-1:1
    assert.ok(Math.abs(Math.sin(rotation.z-direction*Math.PI/4))<1e-6)
    assert.ok(Math.cos(rotation.z-direction*Math.PI/4)>0)
    const {roughness,metalness}=material
    const screw={name,pivot:pivots[name],direction,roughness,metalness}
    for(const key of ['position','normal','color'])screw[key]=[...geometry.attributes[key].array]
    return screw
  })
  root.userData.spinScrew(0,9,0,1)
  const rotorCorners=rotors.reduce((sum,r)=>sum+r.geometry.attributes.position.count,0)
  const bytes=memory(attributes)+index.array.byteLength+rotors.reduce((sum,r)=>sum+memory(r.geometry.attributes),0)
  root.userData.setHullDetail(1)
  const {start,count}=drawRange
  assert.ok(count>0&&count<full&&count%3===0&&start+count<=index.count)
  const low=geometry.clone().setIndex([...index.array.subarray(start,start+count)]).toNonIndexed()
  return [geometry,low].map(({attributes:attr},i)=>{
    const data={name:unit.name,roughness:material.roughness}
    for(const key of ['position','normal','color'])data[key]=[...attr[key].array]
    data.screws=screws
    return {rotors,id:i?id+'-LOD1':id,data,attr,far:(count+rotorCorners)/3,bytes,rotorCorners}
  })
}

function memory(attr){
  return Object.values(attr).reduce((sum,a)=>sum+a.array.byteLength,0)
}

// Match pair-export.py's dominant-axis projection in Blender coordinates.
function projection(position,i){
  const [a,b,c]=[i,i+1,i+2].map(k=>
    new Vector3(position.getX(k),-position.getZ(k),position.getY(k)))
  const normal=b.sub(a).cross(c.sub(a)).toArray().map(Math.abs)
  return [[1,2],[0,2],[0,1]][normal.indexOf(Math.max(...normal))]
}

async function verify({id,data,attr:hull,rotors,rotorCorners,far,bytes}){
  const file=readFileSync(join(out,id+'.glb'))
  assert.equal(file.toString('ascii',0,4),'glTF')
  assert.equal(file.readUInt32LE(4),2)
  assert.equal(file.readUInt32LE(8),file.length)
  const {scene,animations}=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')
  assert.equal(animations.length,1)
  const mixer=new AnimationMixer(scene)
  assert.equal(animations[0].duration,last/fps)
  const action=mixer.clipAction(animations[0])
  action.setLoop(LoopOnce,1)
  action.clampWhenFinished=true // inspect the final pose before wrapping
  action.play()
  mixer.update(0)
  scene.updateMatrixWorld(true)
  const v=new Vector3(),errors={position:0,normal:0,color:0}
  const body=scene.getObjectByName(data.name.replaceAll(' ','_'))
  assert.ok(body?.isMesh)
  const meshes=data.screws.map(({name})=>scene.getObjectByName(name))
  for(const mesh of meshes)assert.ok(mesh?.isMesh&&mesh.parent===body)
  let corners=0
  scene.traverse(o=>{
    if(!o.isMesh)return
    const slot=meshes.indexOf(o)
    assert.ok(o===body||slot>=0)
    const attr=o===body?hull:rotors[slot].geometry.attributes
    const {attributes,index}=o.geometry
    const expected=attr.position.count
    assert.equal(index.count,expected,id+' changed corner count. Check for duplicate or collapsed faces')
    assert.equal(attributes.uv.count,attributes.position.count)
    assert.ok(attributes.uv.array.every(Number.isFinite))
    assert.ok(o.material.vertexColors)
    const finish=o===body?data:data.screws[slot]
    assert.ok(Math.abs(o.material.roughness-finish.roughness)<.001)
    if(o!==body)assert.ok(Math.abs(o.material.metalness-finish.metalness)<.001)
    // Screw vertices and UVs are in shaft-local space. Check its transform separately.
    const transform=o===body?o.matrixWorld:new Matrix4()
    const normalMatrix=new Matrix3().getNormalMatrix(transform)
    let axes
    for(const [k,j] of index.array.entries()){
      const p=attr.position,xyz=[p.getX(k),-p.getZ(k),p.getY(k)]
      if(k%3===0)axes=projection(p,k)
      assert.ok(Math.abs(attributes.uv.getX(j)-xyz[axes[0]]/4)<.001)
      assert.ok(Math.abs(attributes.uv.getY(j)-(1-xyz[axes[1]]/4))<.001)
      for(const key of Object.keys(errors)){
        v.fromBufferAttribute(attributes[key],j)
        if(key==='position')v.applyMatrix4(transform)
        if(key==='normal')v.applyMatrix3(normalMatrix)
        for(let c=0;c<3;c++)errors[key]=Math.max(errors[key],Math.abs(v.getComponent(c)-attr[key].getComponent(k,c)))
      }
    }
    corners+=index.count
  })
  assert.equal(corners,hull.position.count+rotorCorners)
  const identity=new Matrix4()
  for(let i=0;i<=last;i++){
    mixer.setTime(i/fps)
    scene.updateMatrixWorld(true)
    const poses=data.screws.map(({direction,pivot},k)=>[
      meshes[k],new Matrix4().makeRotationZ(direction*2*Math.PI*i/last).setPosition(...pivot)])
    for(const [mesh,expected] of [[body,identity],...poses]){
      assert.ok(mesh.matrixWorld.elements.every((x,k)=>Math.abs(x-expected.elements[k])<.0001),
        id+' '+mesh.name+' pose drift at frame '+i)
    }
  }
  for(const [key,error] of Object.entries(errors))assert.ok(error<.001,id+' '+key+' drift '+error)
  console.log(JSON.stringify({id,triangles:corners/3,far,bytes,glbBytes:file.length,errors,samples:last+1,screws:meshes.length}))
}

mkdirSync(out,{recursive:true})
const scratch=mkdtempSync(join(tmpdir(),'pair-export-'))
try{
  const models=ids.flatMap(sample)
  for(const {id,data} of models)writeFileSync(join(scratch,id+'.json'),JSON.stringify(data))
  const script=fileURLToPath(new URL('./pair-export.py',import.meta.url))
  execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
    '--python',script,'--',scratch,out,...models.map(m=>m.id)],{stdio:['ignore',2,2]})
  for(const model of models)await verify(model)
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
