import {componentSpan} from '../component-span.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {packFleetMesh} from '../pack-fleet.mjs'
import assert from 'node:assert/strict'
import {Mesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Keep the fitting vertices in their local spaces. The Y-up pivot and the
// number of consecutive vertices in each group are enough to bind the deck.
export async function packDeck(dir,id,cutoff=0,wholeRig=false){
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
  // The renderer locates each moving contact shadow by track order.
  // Reject a missing chassis, missing axle or drift between them at export.
  for(let i=0;i<tracks.length;i++){
    const body=tracks[i]
    assert.equal(body.radius,undefined,id+' unpaired axle')
    if(!tracks[i+1]?.radius)continue
    assert.ok(body.slide&&body.axis[2]===-1,id+' vehicle translation')
    // The Ouragan cradle has four axles under a single chassis.
    const axles=(id==='jeanne'||id==='ouragan')?4:id==='tourville'?3:2
    for(let j=1;j<=axles;j++){
      const wheel=tracks[i+j]
      assert.ok(wheel?.radius>0&&wheel.slide&&wheel.axis[2]===-1,id+' missing axle')
      for(const key of ['amplitude','period','delay'])assert.equal(wheel[key],body[key],id+' mismatched '+key)
    }
    i+=axles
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
  // Removing small parts alone can leave a marshaller without arms or a
  // helicopter without a tail rotor. These compact crews stay in one draw.
  // On Sliva retain all articulated parts, but omit the small windings and
  // spokes over the solid drum cores and flanges in the distant draw.
  if(wholeRig&&id!=='sliva'){
    const packed=packFleetMesh(new Mesh(geometry))
    return {focus,tracks,parking,distant:packed.triangles,...packed}
  }
  const large=[],small=[]
  let first=0
  for(const [i,part] of parts.entries()){
    part.computeBoundingBox()
    const {max,min}=part.boundingBox
    // A chassis is immediately followed by its rolling axle tracks.
    // Keep shutters, elevators and rotors independent of vehicle culling.
    const vehicle=tracks[i].radius||tracks[i+1]?.radius
    // Drop the six small cable reels together on the support ship.
    const spanLimit=id==='protecteur'?4:3
    const keep=wholeRig||(!vehicle&&Math.max(max.x-min.x,max.y-min.y,max.z-min.z)>spanLimit)
    const limit=id==='sliva'&&tracks[i].label.endsWith(' drum')?2.12:cutoff
    const span=keep&&limit>0?componentSpan(part):null
    for(let j=0;j<part.index.count;j+=3){
      const list=keep&&(!span||span(part.index.getX(j))>limit)?large:small
      for(let k=0;k<3;k++)list.push(geometry.index.getX(first++))
    }
  }
  geometry.setIndex(large.concat(small))
  const mesh=new Mesh(geometry)
  const packed=packFleetMesh(mesh)
  return {focus,tracks,parking,distant:large.length/3,...packed}
}
