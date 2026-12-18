// Compare every moving packed vertex to the two exported Blender hierarchies.
// Run with node tools/eastern-parity.mjs DIRECTORY [model ...]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {AnimationMixer,LoopOnce,Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {navalModel} from '../models/naval.js'
import hulls from '../models/naval.json' with {type:'json'}

const models=process.argv.length>3?process.argv.slice(3):['udaloy','sovremenny']
for(const model of models){
  const data=Uint8Array.from(readFileSync(join(process.argv[2],model+'-rig.glb')))
  const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer,'')
  assert.equal(animations.length,1)
  const [clip]=animations
  assert.equal(clip.duration,12)
  const {batteries,lift,scanners=[]}=hulls[model]
  assert.equal(clip.tracks.length,2*batteries.length+Number(!!lift)+scanners.length)
  const player=new AnimationMixer(scene)
  const action=player.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const root=navalModel({model})
  const g=root.children[0].geometry.attributes
  const parts=[],restNormal=g.normal.clone(),rotated=new Vector3()
  let maxRest=0,maxRotation=0
  const p=new Vector3(),n=new Vector3(),r=new Vector3(),matrix=new Matrix3()
  scene.updateMatrixWorld(true)
  // Vertex splits can change after the pivots are recentered. A UV seam
  // may duplicate a point, so match on both position and surface normal.
  const groups=batteries.map(({range},k)=>({range,names:['House'+(k+1),'Barrel'+(k+1)]}))
  for(const [i,{range}] of scanners.entries())groups.push({range,names:['Scanner'+(i+1)]})
  if(lift)groups.push({range:lift.range,names:['Elevator']})
  for(const {range,names} of groups){
    for(const [j,name] of names.entries()){
      const ob=scene.getObjectByName(name)
      const {position,normal}=ob.geometry.attributes
      const rest=Array.from({length:position.count},(_,i)=>
        new Vector3().fromBufferAttribute(position,i).applyMatrix4(ob.matrixWorld))
      const pairs=[]
      for(let v=range[j];v<range[j+1];v++){
        p.fromBufferAttribute(g.position,v)
        n.fromBufferAttribute(g.normal,v)
        let match=-1,best=Infinity
        for(const [i,q] of rest.entries()){
          if(q.distanceToSquared(p)>1e-9)continue
          const error=r.fromBufferAttribute(normal,i).distanceToSquared(n)
          if(error<best){match=i;best=error}
        }
        assert.ok(match>=0,ob.name+' unmatched vertex '+v)
        maxRest=Math.max(maxRest,Math.sqrt(best))
        pairs.push([v,match])
      }
      parts.push({ob,position,normal,pairs})
    }
  }
  let samples=0,maxPosition=0,maxNormal=0
  for(let frame=0;frame<=288;frame++){
    const t=frame/24
    player.setTime(t)
    scene.updateMatrixWorld(true)
    root.userData.animateDeck(t,8,0,true,0)
    for(const {ob,position,normal,pairs} of parts){
      matrix.getNormalMatrix(ob.matrixWorld)
      for(const [v,i] of pairs){
        p.fromBufferAttribute(position,i).applyMatrix4(ob.matrixWorld)
        n.fromBufferAttribute(normal,i).applyMatrix3(matrix)
        maxPosition=Math.max(maxPosition,p.distanceTo(r.fromBufferAttribute(g.position,v)))
        maxNormal=Math.max(maxNormal,n.distanceTo(r.fromBufferAttribute(g.normal,v)))
        rotated.fromBufferAttribute(restNormal,v).applyMatrix3(matrix)
        maxRotation=Math.max(maxRotation,rotated.distanceTo(r))
        samples++
      }
    }
  }
  console.log(JSON.stringify({model,samples,maxPosition,maxNormal,maxRest,maxRotation}))
  // Recentring the Blender parts recalculates tiny face normals (~0.02°).
  // Measure that separately from rotating the original packed snorm16s.
  assert.ok(maxPosition<.00001&&maxRest<.0005&&maxNormal<.0005)
  assert.ok(maxRotation<.00004)
}

// Separate from GLB inspection. This measures the CPU pose update in isolation,
// including both dwells. No GPU uploads, scene traversal or draws.
for(const model of models){
  const {animateDeck}=navalModel({model}).userData
  const times=[]
  for(let i=-720;i<2160;i++){
    const start=performance.now()
    animateDeck((i+720)/60,8,0,true,0)
    if(i>=0)times.push(performance.now()-start)
  }
  times.sort((a,b)=>a-b)
  console.log(JSON.stringify({model,node:process.version,frames:times.length,
    medianMs:times[1080],p95Ms:times[2052]}))
}
