// node tools/northern-parity.mjs DIRECTORY
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {AnimationMixer,LoopOnce,Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {navalModel} from '../models/naval.js'
import {crossingHull} from '../naval-register.js'

for(const id of ['alfa','kilo','typhoon','resolution']){
  const bytes=Uint8Array.from(readFileSync(join(process.argv[2],id+'.glb')))
  const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const root=navalModel(crossingHull('transit-'+id))
  const {animateDeck,screws}=root.userData
  const {position,normal}=root.children[0].geometry.attributes
  assert.equal(animations.length,1)
  const [clip]=animations
  assert.equal(clip.duration,8)
  assert.equal(clip.tracks.length,screws.length)
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const a=new Vector3(),b=new Vector3(),n=new Matrix3()
  let maxPosition=0,maxNormal=0,samples=0
  for(let frame=0;frame<=192;frame++){
    mixer.setTime(frame/24)
    scene.updateMatrixWorld(true)
    animateDeck(frame/24,8,0,true,0)
    for(const {name,start,end} of screws){
      const part=scene.getObjectByName(name)
      const attrs=part.geometry.attributes
      assert.equal(attrs.position.count,end-start)
      n.getNormalMatrix(part.matrixWorld)
      for(let i=start;i<end;i++){
        a.fromBufferAttribute(attrs.position,i-start).applyMatrix4(part.matrixWorld)
        b.fromBufferAttribute(position,i)
        maxPosition=Math.max(maxPosition,a.distanceTo(b))
        a.fromBufferAttribute(attrs.normal,i-start).applyMatrix3(n)
        b.fromBufferAttribute(normal,i)
        maxNormal=Math.max(maxNormal,a.distanceTo(b))
        samples++
      }
    }
  }
  console.log({id,samples,maxPosition,maxNormal})
  assert(maxPosition<.00001&&maxNormal<.00006,id)
}
