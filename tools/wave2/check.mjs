import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {waveTwo} from '../../naval-register.js'
import {navalModel,pennantPin} from '../../models/naval.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3} from 'three'

// Compare the delivered morph animation to the model the ocean will display.
// The exporter may split vertices for UVs and paint, so compare positions by
// their rest pose. A naive vertex index comparison misses split seam errors.
// The geometry comparison runs in Node without an image decoder.
const loader=new GLTFLoader().register(()=>({name:'GeometryOnly',loadTexture:()=>Promise.resolve(null)}))
const vector=new Vector3()
const selected=process.argv.slice(3)
for(const id of selected)assert(waveTwo.some(unit=>unit.model===id),id)
for(const unit of waveTwo){
  if(selected.length&&!selected.includes(unit.model))continue
  const file=join(process.argv[2],unit.model+'.glb')
  const {scene,animations}=await loader.parseAsync(Uint8Array.from(readFileSync(file)).buffer,'')
  const cloth=scene.children.find(c=>c.morphTargetInfluences)
  assert.equal(animations.length,1)
  const mounts={kresta1:4,kresta2:4,belknap:4,leahy:4,leander:4,kashin:4,grisha:3,petya:2,type21:4,bristol:6,ticonderoga:4,nimitz:6,kidd:6,adams:3,knox:2,brooke:2,garcia:2}[unit.model]??0
  const duration=mounts?12:2
  assert.equal(animations[0].duration,duration)
  if(duration===12)assert.equal(animations[0].tracks.filter(t=>t.name.endsWith('.quaternion')).length,mounts*2)
  assert.equal(cloth.morphTargetInfluences.length,15)
  const game=navalModel(unit),flag=game.children[1]
  assert.ok(flag.position.distanceTo(cloth.position)<1e-4)
  assert.ok(flag.scale.distanceTo(cloth.scale)<1e-4)
  assert.equal(pennantPin(unit)[3],flag.scale.x)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  const p=flag.geometry.attributes.position
  const points=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
  const match=Array.from({length:cloth.geometry.attributes.position.count},(_,i)=>{
    cloth.getVertexPosition(i,vector)
    const index=points.findIndex(q=>q.distanceTo(vector)<1e-5)
    assert.ok(index>=0,file)
    return index
  })
  let error=0
  for(let t=0;t<=duration;t+=1/32){
    mixer.setTime(t)
    game.userData.animate(t)
    for(const [i,j] of match.entries()){
      const q=points[j].fromBufferAttribute(p,j)
      error=Math.max(error,cloth.getVertexPosition(i,vector).distanceTo(q)*cloth.scale.x)
    }
  }
  assert.ok(error<1e-4,file+' clip error '+error)
  console.log(unit.model,error)
}
