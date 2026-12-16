// node tools/quay-blend.mjs /tmp/deck-assets /tmp/Norway-Lights.blend
// First build the hulls and pennants with tools/deck-export.mjs.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {vesselFor} from '../regions.js'
import {historical} from '../historical.js'

const fps=24
function fittings(id){
  const root=historical(vesselFor({region:2},id),1987)
  const hull=root.children[0]
  const mesh=hull.getObjectByName('Deck lighting').children[0]
  const cloth=[]
  const {geometry,skeleton}=mesh
  const {position,normal,color,skinIndex}=geometry.attributes
  // A single lamp rotates directly. Combined fittings rotate on bones.
  const pivots=skeleton?.bones??[mesh]
  const partFor=i=>skinIndex?.getX(i)??0
  const parts=pivots.map(bone=>({
    name:bone.name,parent:pivots.indexOf(bone.parent),pivot:bone.position.toArray(),
    points:[],normals:[],paint:[],indices:[],yaw:[],pitch:[],world:[]
  }))
  const local=[]
  const read=(attr,i)=>new Vector3().fromBufferAttribute(attr,i).toArray()
  for(let i=0;i<position.count;i++){
    const part=parts[partFor(i)]
    local.push(part.points.length)
    part.points.push(read(position,i))
    part.normals.push(read(normal,i))
    part.paint.push(read(color,i))
  }
  for(const i of geometry.index.array)parts[partFor(i)].indices.push(local[i])
  for(let frame=0;frame<=12*fps;frame++){
    root.userData.animate(frame/fps)
    root.updateMatrixWorld(true)
    pivots.forEach((bone,i)=>{
      parts[i].yaw.push(bone.rotation.y)
      parts[i].pitch.push(bone.rotation.x)
      // Compare the composed runtime skin transform with Blender after reopening.
      const world=bone.matrixWorld.clone()
      if(skeleton)world.multiply(skeleton.boneInverses[i]).multiply(mesh.bindMatrix)
      parts[i].world.push(world.toArray())
    })
    // Match deck-export.mjs's two-second wind cycle and final 144 cloth corners.
    if(frame<2*fps){
      root.userData.flyPennant(frame/fps,10,.25)
      cloth.push([...hull.geometry.attributes.position.array.subarray(-144*3)])
    }
  }
  return {id,parts,cloth}
}

const script=fileURLToPath(new URL('./quay-blend.py',import.meta.url))
// Append C05 P7 to assemble just the two Atlantic auxiliaries.
const [source,output,...ids]=process.argv.slice(2)
const ships=(ids.length?ids:['P6','P5','C06']).map(fittings)
execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
  '--python',script,'--',resolve(source),resolve(output)],{
  input:JSON.stringify({fps,ships}),stdio:['pipe',1,2]
})

// Reload the portable edition as a client would. Compare every moving part
// and every pennant corner to the same samples used by the Blender check.
for(const {id,parts,cloth} of ships){
  const bytes=readFileSync(resolve(output,'..',id+'-rig.glb'))
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.equal(animations.length,1)
  const [clip]=animations
  assert.equal(clip.duration,12)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(clip).play()
  const [hull]=scene.children
  assert.equal(scene.children.length,1)
  const nodes=parts.map(p=>scene.getObjectByName(hull.name+'_'+p.name))
  const flag=hull.children.find(o=>o.morphTargetInfluences)
  assert.equal(flag.geometry.index.count*3,cloth[0].length)
  const v=new Vector3()
  let delta=0
  for(let frame=0;frame<fps*12;frame++){
    mixer.setTime(frame/fps)
    scene.updateMatrixWorld(true)
    for(const [i,obj] of nodes.entries()){
      const expected=parts[i].world[frame]
      obj.matrixWorld.elements.forEach((x,j)=>{delta=Math.max(delta,Math.abs(x-expected[j]))})
    }
    const expected=cloth[frame%cloth.length]
    for(const [k,j] of flag.geometry.index.array.entries()){
      flag.getVertexPosition(j,v).applyMatrix4(flag.matrixWorld)
      for(let c=0;c<3;c++)delta=Math.max(delta,Math.abs(v.getComponent(c)-expected[3*k+c]))
    }
  }
  assert.ok(delta<.0001,id+' GLB pose drift '+delta)
  console.log(JSON.stringify({id,frames:12*fps,tracks:clip.tracks.length,delta,bytes:bytes.length}))
}
