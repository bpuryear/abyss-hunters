// Verify the Blender round trip and measure the production mesh, in Node.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {AnimationMixer,Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'
import {launch,tender} from '../models/atlantic-studio.js'

const dir=process.argv[2]||'/tmp/fleet-assets'
for(const id of ['C04','C05','P7','P9','Haldor','Kestrel','C04-LOD1','P9-LOD1']){
  const unit=id==='Haldor'?tender:id==='Kestrel'?launch:vesselFor({region:2},id.split('-')[0])
  const model=historical(unit,1987),fly=model.userData.flyPennant
  const g=model.children[0].geometry,attr=g.attributes
  const distant=id.endsWith('-LOD1')
  const bytes=Object.values(attr).reduce((s,a)=>s+a.array.byteLength,g.index?.array.byteLength||0)
  fly?.(0,10,.25,0)
  model.userData.setHullDetail?.(1)
  const far=Math.min(attr.position.count,g.drawRange.count)/3
  if(distant)assert(g.index&&far>0&&far<attr.position.count/3)
  else model.userData.setHullDetail?.(3)
  const triangles=distant?far:attr.position.count/3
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
    let axes
    for(const [i,j] of mesh.index.array.entries()){
      let k=o.morphTargetInfluences?attr.position.count-144+i:i
      if(g.index){
        k=g.index.getX(g.drawRange.start+i)
        if(i%3===0)axes=projection(g,i)
        const p=attr.position,xyz=[p.getX(k),-p.getZ(k),p.getY(k)],uv=mesh.attributes.uv
        error=Math.max(error,Math.abs(uv.getX(j)-xyz[axes[0]]/4),Math.abs(uv.getY(j)-(1-xyz[axes[1]]/4)))
      }
      if(unit===tender){
        // Round trip places the separated hoist after the fixed hull.
        const {start,end}=model.userData.hoist
        if(hoist)k=start+i
        else if(!o.morphTargetInfluences&&k>=start)k+=end-start
      }
      for(const key of ['position','color','normal']){
        v.fromBufferAttribute(mesh.attributes[key],j)
        if(key==='position')v.applyMatrix4(o.matrixWorld)
        for(let c=0;c<3;c++)error=Math.max(error,Math.abs(v.getComponent(c)-attr[key].getComponent(k,c)))
      }
    }
    corners+=mesh.index.count
  })
  assert.equal(corners,triangles*3)
  assert.ok(error<.001,id+' geometry, UV or paint drift '+error)
  const frames=unit===tender?144:fly?48:0
  assert.equal(Boolean(flag),Boolean(fly))
  if(fly)for(let i=0;i<=frames;i++){
    mixer.setTime(i/24)
    fly(i/24,10,.25)
    for(const [k,j] of flag.geometry.index.array.entries()){
      flag.getVertexPosition(j,v)
      for(let c=0;c<3;c++)assert.ok(Math.abs(v.getComponent(c)-attr.position.getComponent(corners-144+k,c))<.0001,id+' cloth at '+i)
    }
    if(unit===tender)checkHoist(scene.getObjectByName('Hoist'),i)
  }
  console.log(JSON.stringify({id,triangles,far,bytes,error,samples:frames?frames+1:0}))
}

// Match atlas1987.py's dominant-axis UV projection in Blender coordinates.
function projection(g,i){
  const [a,b,c]=[0,1,2].map(offset=>{
    const k=g.index.getX(g.drawRange.start+i+offset),p=g.attributes.position
    return new Vector3(p.getX(k),-p.getZ(k),p.getY(k))
  })
  const normal=b.sub(a).cross(c.sub(a)).toArray().map(Math.abs)
  return [[1,2],[0,2],[0,1]][normal.indexOf(Math.max(...normal))]
}

// Measure the exported line rings and block face independently of batching order.
function checkHoist(hoist,frame){
  const angle=.055*Math.sin(Math.PI*2*frame/144)
  assert.ok(Math.abs(hoist.rotation.x-angle)<1e-5)
  hoist.updateWorldMatrix(true,false)
  const pos=hoist.geometry.attributes.position,v=new Vector3()
  const deck=tender.beam*.33
  function center(height,side=0){
    const bounds=new Box3()
    for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j)
      if(Math.abs(v.y+22.6-height)<.001&&(!side||v.x*side>0))
        bounds.expandByPoint(v.applyMatrix4(hoist.matrixWorld))
    }
    assert.ok(!bounds.isEmpty(),'missing hoist ring or block face')
    return bounds.getCenter(new Vector3())
  }
  const face=center(10.71+1.37)
  for(const side of [-1,1]){
    const pivot=new Vector3(2+side*.4,deck+22.6,56)
    assert.ok(center(22.6,side).distanceTo(pivot)<.001,'line head moved at '+frame)
    // The line ends 8 cm inside the block along the rotated vertical.
    const seat=face.clone().add(new Vector3(side*.4,-.08*Math.cos(angle),-.08*Math.sin(angle)))
    assert.ok(center(12,side).distanceTo(seat)<.001,'line missed block at '+frame)
  }
}
