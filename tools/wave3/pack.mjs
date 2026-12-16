import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Mesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {packMesh} from '../pack-mesh.mjs'

// Keep the fitting vertices in their local spaces. The Y-up pivot and the
// number of consecutive vertices in each group are enough to bind the deck.
export async function packDeck(dir,id){
  const {focus,tracks,parking}=JSON.parse(readFileSync(join(dir,id+'.motion.json'),'utf8'))
  const bytes=readFileSync(join(dir,'animated',id+'.glb'))
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.equal(animations.length,1,id)
  assert.equal(animations[0].duration,12,id)
  assert.equal(focus.length,3)
  assert.ok(focus.every(Number.isFinite)&&tracks.length>0&&tracks.length<255,id)
  if(parking){
    assert.ok(parking.length<=8&&parking.every(v=>v.length===2&&v.every(Number.isFinite)))
    assert.equal(tracks.length,6)
    assert.equal(tracks.filter(t=>t.radius).length,4)
    for(const t of tracks)assert.ok(t.slide&&t.axis[2]===-1&&(!t.radius||t.radius>0))
  }
  const parts=tracks.map(t=>{
    const item=scene.getObjectByName(t.name)
    assert.ok(item?.isMesh&&item.userData.fitting===t.label,id+' '+t.name)
    assert.ok(t.pivot.every(Number.isFinite)&&Math.hypot(...t.axis)===1)
    assert.ok([2,3,4,6,12].includes(t.period)&&Number.isFinite(t.amplitude))
    t.count=item.geometry.attributes.position.count
    return item.geometry
  })
  // Preserve silhouettes of cranes, planes and other large assemblies in
  // economy mode. Only remove complete small parts, never individual faces.
  const geometry=mergeGeometries(parts)
  const large=[],small=[]
  let first=0
  for(const part of parts){
    part.computeBoundingBox()
    const {max,min}=part.boundingBox
    // Cull both chassis and wheels together on the four flight decks.
    const list=!parking&&Math.max(max.x-min.x,max.y-min.y,max.z-min.z)>3?large:small
    for(let i=0;i<part.index.count;i++)list.push(geometry.index.getX(first++))
  }
  geometry.setIndex(large.concat(small))
  const mesh=new Mesh(geometry)
  const {binary,...stats}=packMesh(mesh)
  return {focus,tracks,parking,distant:large.length/3,...stats,data:gzipSync(binary,{level:9}).toString('base64')}
}
