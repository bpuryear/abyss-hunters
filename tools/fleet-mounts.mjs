// node tools/fleet-mounts.mjs /tmp/library [nimitz ...]  (Blender 4.3)
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {AnimationMixer,LoopOnce,Mesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {installLamps} from '../models/lamps.js'
import anchors from '../models/anchors.json' with {type:'json'}
import {navalRegister} from '../naval-register.js'

const fps=24,frames=12*fps
const fleet=navalRegister.filter(s=>s.year===1987&&s.kind==='ship'&&anchors[s.model]?.mount)
function sampleMount(id){
  const rig=installLamps(new Mesh(),id)
  const [mesh]=rig.group.children
  const {skeleton,geometry}=mesh
  const {position,normal,color,skinIndex}=geometry.attributes
  assert.deepEqual(skeleton.bones.map(b=>b.name),['lamp','plinth','pod','crest'])
  const bones=skeleton.bones.slice(1)
  const [base,pod,crest]=bones
  assert.equal(crest.parent,pod)
  const parts=bones.map(bone=>({
    name:id+'_'+bone.name,
    pivot:(bone===crest?bone.position:bone.position.clone().sub(base.position)).toArray(),
    points:[],normals:[],paint:[],indices:[],angles:[],world:[]
  }))
  const local=[]
  const read=(attr,i)=>new Vector3().fromBufferAttribute(attr,i).toArray()
  for(let i=0;i<position.count;i++){
    const part=parts[skinIndex.getX(i)-1]
    if(!part)continue
    local[i]=part.points.length
    part.points.push(read(position,i))
    part.normals.push(read(normal,i))
    part.paint.push(read(color,i))
  }
  for(const i of geometry.index.array)parts[skinIndex.getX(i)-1]?.indices.push(local[i])
  for(let frame=0;frame<=frames;frame++){
    rig.sample(frame/fps)
    rig.group.updateMatrixWorld(true)
    const origin=base.matrixWorld.clone().invert()
    bones.forEach((bone,i)=>{
      if(i)parts[i].angles.push(bone===crest?bone.rotation.x:bone.rotation.y)
      // Match the skin transform after removing the deck translation.
      parts[i].world.push(origin.clone().multiply(bone.matrixWorld)
        .multiply(skeleton.boneInverses[i+1]).multiply(mesh.bindMatrix).toArray())
    })
  }
  return {id,parts}
}

const [destination,...requested]=process.argv.slice(2)
assert.ok(destination,'Expected an output directory')
const output=resolve(destination)
const ids=fleet.map(s=>s.model)
for(const id of requested)assert.ok(ids.includes(id),'Unknown mount '+id)
const mounts=[...new Set(requested.length?requested:ids)].map(sampleMount)
mkdirSync(output,{recursive:true})
const script=fileURLToPath(new URL('./fleet-mounts.py',import.meta.url))
execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
  '--python',script,'--',output],{
  input:JSON.stringify({fps,frames,mounts}),stdio:['pipe',1,2]
})

let total=statSync(resolve(output,'Fleet-Mounts.blend')).size
for(const {id,parts} of mounts){
  const bytes=readFileSync(resolve(output,id+'.glb'))
  total+=bytes.length
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.equal(animations.length,1)
  const [clip]=animations
  assert.equal(clip.duration,frames/fps)
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const nodes=parts.map(p=>scene.getObjectByName(p.name))
  assert.equal(scene.getObjectsByProperty('isMesh',true).length,3)
  let delta=0
  for(const [i,node] of nodes.entries()){
    assert.equal(node.parent,nodes[i-1]??scene)
    assert.equal(node.geometry.index.count,parts[i].indices.length)
    assert.ok(node.material.vertexColors)
    // Blender may renumber vertices. Compare positions and paint per corner.
    const {position,color}=node.geometry.attributes
    const v=new Vector3(),expected=new Vector3()
    for(const [corner,j] of node.geometry.index.array.entries()){
      const k=parts[i].indices[corner]
      assert.ok(v.fromBufferAttribute(position,j).distanceTo(expected.fromArray(parts[i].points[k]))<1e-5,id)
      assert.ok(v.fromBufferAttribute(color,j).distanceTo(expected.fromArray(parts[i].paint[k]))<1e-5,id)
    }
    assert.deepEqual(parts[i].world[0],parts[i].world[frames])
  }
  for(let frame=0;frame<=frames;frame++){
    mixer.setTime(frame/fps)
    scene.updateMatrixWorld(true)
    nodes.forEach((node,i)=>node.matrixWorld.elements.forEach((x,j)=>{
      delta=Math.max(delta,Math.abs(x-parts[i].world[frame][j]))
    }))
  }
  assert.ok(delta<.0001,id+' pose drift '+delta)
  console.log(JSON.stringify({id,frames,delta,bytes:bytes.length}))
}
console.log(JSON.stringify({mounts:mounts.length,total}))
