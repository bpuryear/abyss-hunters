// Verify the Blender round trip and measure the production mesh, in Node.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {AnimationMixer,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'
import {tender} from '../models/atlantic-studio.js'

const dir=process.argv[2]||'/tmp/fleet-assets'
for(const id of ['C04','C05','P7','P9','Haldor']){
  const unit=id==='Haldor'?tender:vesselFor({region:2},id)
  const model=historical(unit,1987),fly=model.userData.flyPennant
  const g=model.children[0].geometry,attr=g.attributes
  const triangles=attr.position.count/3
  const bytes=Object.values(attr).reduce((s,a)=>s+a.array.byteLength,0)
  fly?.(0,10,.25,0)
  const far=Math.min(triangles,g.drawRange.count/3)
  fly?.(0,10,.25)
  const file=readFileSync(dir+'/'+id+'.glb')
  const {scene,animations}=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')
  const mixer=new AnimationMixer(scene)
  for(const clip of animations)mixer.clipAction(clip).play()
  mixer.update(0)
  scene.updateMatrixWorld(true)
  let flag,corners=0,error=0
  const v=new Vector3()
  scene.traverse(o=>{
    if(!o.isMesh)return
    const mesh=o.geometry
    assert.ok(mesh.attributes.uv.array.every(Number.isFinite))
    if(o.morphTargetInfluences)flag=o
    const hoist=o.name==='Hoist'
    for(const [i,j] of mesh.index.array.entries()){
      let k=o.morphTargetInfluences?attr.position.count-144+i:i
      if(unit===tender){
        // Round trip places the separated hoist after the fixed hull.
        if(hoist)k=far*3-76*3+i
        else if(!o.morphTargetInfluences&&k>=far*3-76*3)k+=76*3
      }
      for(const key of ['position','color','normal']){
        v.fromBufferAttribute(mesh.attributes[key],j)
        if(key==='position')v.applyMatrix4(o.matrixWorld)
        for(let c=0;c<3;c++)error=Math.max(error,Math.abs(v.getComponent(c)-attr[key].getComponent(k,c)))
      }
    }
    corners+=mesh.index.count
  })
  assert.equal(corners,attr.position.count)
  assert.ok(error<.001,id+' geometry or paint drift '+error)
  const frames=unit===tender?144:fly?48:0
  assert.equal(Boolean(flag),Boolean(fly))
  if(fly)for(let i=0;i<=frames;i++){
    mixer.setTime(i/24)
    fly(i/24,10,.25)
    for(const [k,j] of flag.geometry.index.array.entries()){
      flag.getVertexPosition(j,v)
      for(let c=0;c<3;c++)assert.ok(Math.abs(v.getComponent(c)-attr.position.getComponent(corners-144+k,c))<.0001,id+' cloth at '+i)
    }
    if(unit===tender)assert.ok(Math.abs(scene.getObjectByName('Hoist').rotation.x-.055*Math.sin(Math.PI*2*i/144))<1e-5)
  }
  console.log(JSON.stringify({id,triangles,far,bytes,error,samples:frames?frames+1:0}))
}
