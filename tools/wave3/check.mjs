// Check the shipping deck against Blender's evaluated GLB, including local
// pivots, skin indices, reversed seeks and interpolated frames across the seam.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {AnimationMixer,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {navalRegister} from '../../naval-register.js'
import {navalModel,deckFocus} from '../../models/naval.js'

const rows=[]
const loader=new GLTFLoader()
for(const unit of navalRegister){
  const id=unit.model
  const bytes=readFileSync(join(process.argv[2],'animated',id+'.glb'))
  const {scene,animations}=await loader.parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.equal(animations.length,1,id)
  assert.equal(animations[0].duration,12,id)
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  const game=navalModel(unit)
  const deck=game.children.find(o=>o.userData.fitting)
  const {position,skinIndex}=deck.geometry.attributes
  const focus=deckFocus(unit)
  assert.ok(focus.length===3&&focus.every(Number.isFinite))
  const refs=deck.skeleton.bones.map((bone,i)=>{
    const src=scene.getObjectByName('Deck'+String(i).padStart(2,'0'))
    assert.equal(src.userData.fitting,bone.name)
    assert.ok(src.geometry.attributes.uv)
    return src
  })
  const p=new Vector3(),q=new Vector3()
  const times=Array.from({length:97},(_,i)=>i/8).concat([11.999,5.8125,2.32,2.32,13.15,0])
  let worst=0,lowest=Infinity
  const tracks=new Set()
  for(const time of times){
    mixer.setTime(time)
    scene.updateMatrixWorld()
    game.userData.animate(time)
    game.updateMatrixWorld()
    let start=0
    refs.forEach((src,i)=>{
      const points=src.geometry.attributes.position
      const bone=deck.skeleton.bones[i]
      if(time===0)bone.userData.rest=bone.matrix.clone()
      else if(!bone.matrix.equals(bone.userData.rest))tracks.add(bone.name)
      // Check all vertices at rest, and span each fitting at every pose.
      const step=time===0?1:Math.max(1,Math.floor(points.count/12))
      for(let j=0;j<points.count;j+=step){
        assert.equal(skinIndex.getX(start+j),i)
        deck.getVertexPosition(start+j,p)
        q.fromBufferAttribute(points,j).applyMatrix4(src.matrixWorld)
        worst=Math.max(worst,p.distanceTo(q))
        lowest=Math.min(lowest,p.y)
        assert.ok(deck.boundingSphere.radius+.0001>=p.length(),id+' culling sphere')
      }
      start+=points.count
    })
    assert.equal(start,position.count)
  }
  assert.ok(worst<.001,id+' maximum error '+worst)
  assert.ok(lowest>-18,id+' unexpected fitting depth '+lowest)
  assert.ok(tracks.size>=2,id+' lacks independent motions')
  rows.push({id,tracks:[...tracks],samples:times.length,maximumErrorM:worst,
    sha256:createHash('sha256').update(bytes).digest('hex')})
  game.children.forEach(o=>{o.material.dispose();o.geometry.dispose()})
}
console.log(JSON.stringify(rows,null,2))
