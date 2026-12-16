// Companion to deck-export.mjs. Export the static draw range actually
// submitted below 1.15 pixels per metre, using the same Blender conversion.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const out=resolve(process.argv[2]||'/tmp/deck-assets')
const scratch=mkdtempSync(join(tmpdir(),'deck-range-'))
const ids=['P5','C06']
const script=fileURLToPath(new URL('./atlas1987.py',import.meta.url))
const name=id=>id+'-LOD1'

function sample(id){
  const unit=vesselFor({region:2},id)
  const root=historical(unit,1987)
  const {geometry,material}=root.children[0]
  root.userData.flyPennant(0,10,.25,0)
  const {start,count}=geometry.drawRange
  assert.ok(!geometry.index&&start===0&&count>0&&count%3===0)
  assert.ok(count<geometry.attributes.position.count)
  const data={name:unit.name+' LOD1',roughness:material.roughness,frames:[]}
  for(const key of ['position','normal','color']){
    data[key]=Array.from(geometry.attributes[key].array.subarray(0,count*3))
  }
  writeFileSync(join(scratch,name(id)+'.json'),JSON.stringify(data))
  return data
}

async function verify(id,data){
  const file=readFileSync(join(out,name(id)+'.glb'))
  const {scene,animations}=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')
  assert.equal(animations.length,0)
  const meshes=[]
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
  assert.equal(meshes.length,1)
  const [{geometry:{attributes,index},material,matrixWorld}]=meshes
  assert.equal(index.count*3,data.position.length)
  assert.ok(material.vertexColors&&attributes.uv.array.every(Number.isFinite))
  const normals=new Matrix3().getNormalMatrix(matrixWorld)
  const v=new Vector3(),errors={position:0,normal:0,color:0}
  for(const key of Object.keys(errors)){
    for(const [i,j] of index.array.entries()){
      v.fromBufferAttribute(attributes[key],j)
      if(key==='position')v.applyMatrix4(matrixWorld)
      if(key==='normal')v.applyMatrix3(normals)
      for(let c=0;c<3;c++)errors[key]=Math.max(errors[key],Math.abs(v.getComponent(c)-data[key][3*i+c]))
    }
    assert.ok(errors[key]<.001,id+' '+key+' drift '+errors[key])
  }
  console.log(JSON.stringify({id:name(id),triangles:index.count/3,glbBytes:file.length,errors}))
}

try{
  mkdirSync(out,{recursive:true})
  const models=ids.map(sample)
  execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
    '--python',script,'--',scratch,out,...ids.map(name)],{stdio:['ignore',2,2]})
  for(const [i,id] of ids.entries())await verify(id,models[i])
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
