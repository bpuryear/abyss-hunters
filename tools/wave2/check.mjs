import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import hulls from '../../models/naval.json' with {type:'json'}
import {flaggedHulls} from '../../naval-register.js'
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
for(const id of selected)assert(flaggedHulls.some(unit=>unit.model===id),id)
for(const unit of flaggedHulls){
  if(selected.length&&!selected.includes(unit.model))continue
  const file=join(process.argv[2],unit.model+'.glb')
  const {scene,animations}=await loader.parseAsync(Uint8Array.from(readFileSync(file)).buffer,'')
  const cloth=scene.children.find(c=>c.morphTargetInfluences)
  assert.equal(animations.length,1)
  const mounts={longbeach:6,california:6,virginia:6,kynda:9,kirov:10,kiev:12,forrestal:6,kittyhawk:6,cimarron:13,lst:10,essex:16,casablanca:5,gato:3,b1:2,viic:3,tclass:1,flower:6,z36:7,tribal:7,river:5,kresta1:8,kresta2:8,belknap:4,leahy:4,leander:4,kashin:4,grisha:3,petya:2,type21:4,bristol:6,ticonderoga:4,nimitz:5,kidd:6,adams:3,rommel:3,knox:2,brooke:2,garcia:2}[unit.model]??0
  const scanner=unit.model==='kynda'||unit.model==='kirov'||unit.model==='kiev'||unit.model==='emory'||unit.model==='yellowstone'
  const duration=mounts||scanner?12:2
  assert.equal(animations[0].duration,duration)
  if(duration===12)assert.equal(animations[0].tracks.filter(t=>t.name.endsWith('.quaternion')).length,mounts*2+Number(scanner))
  assert.equal(cloth.morphTargetInfluences.length,15)
  const game=navalModel(unit),flag=game.children[1]
  assert.ok(flag.position.distanceTo(cloth.position)<1e-4)
  assert.ok(flag.scale.distanceTo(cloth.scale)<1e-4)
  assert.equal(pennantPin(unit)[3],flag.scale.x)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  if(scanner){
    const rotor=scene.getObjectByName('Scanner1')
    const [{base,range:[start,end]}]=hulls[unit.model].scanners
    const pivot=new Vector3(...base)
    assert.ok(rotor.position.distanceTo(pivot)<1e-4)
    const g=game.children[0].geometry,attr=g.attributes.position
    const rest=attr.array.slice(start*3,end*3)
    const indices=g.index.array.slice(0,hulls[unit.model].distant*3)
    const retained=new Set(indices)
    for(let i=start;i<end;i++)assert.ok(retained.has(i),'missing distant scanner vertex')
    let maxError=0,travel=0
    for(let frame=0;frame<=288;frame++){
      mixer.setTime(frame/24)
      game.userData.animateDeck(frame/24,8,0,true,0)
      for(let i=start;i<end;i++){
        const ref=vector.fromArray(rest,3*(i-start)).sub(pivot).applyQuaternion(rotor.quaternion).add(pivot)
        maxError=Math.max(maxError,ref.distanceTo(new Vector3().fromBufferAttribute(attr,i)))
        travel=Math.max(travel,ref.distanceTo(new Vector3().fromArray(rest,3*(i-start))))
      }
    }
    assert.ok(travel>4&&maxError<1e-4,file+' scanner error '+maxError)
    console.log(unit.model,'scanner',end-start,'vertices, 289 frames, max error',maxError)
  }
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
