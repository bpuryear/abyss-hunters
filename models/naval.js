import {deckBatteries} from './deck-batteries.js'
import {pennant} from './pennant.js'
import covers from './deck-cover.json' with {type:'json'}
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import hulls from './naval.json' with {type:'json'}

export const pennantPin=unit=>hulls[unit?.model]?.pin

export function mk10Mount(unit){
  if(['leahy','belknap','longbeach'].includes(unit?.model))return hulls[unit.model].batteries[0]
}

export function mk10bMount(unit){
  if(unit?.model==='leahy'||unit?.model==='longbeach')return hulls[unit.model].batteries[1]
}

// Use the packed train and elevation groups directly. Both Kynda twins
// face aft on separate decks, the other two ships have opposing pairs.
const sovietViews={
  kresta2:{shtorm:0,shtormb:1},
  kiev:{shtorm:1,shtormb:2,ak726:0,ak726b:3},
  kresta1:{volna:0,volnab:1},
  kynda:{volna:2,ak726:3,ak726b:4},
  kashin:{volna:1,volnab:2,ak726:0,ak726b:3},
  petya:{ak726:0,ak726b:1}
}
export function sovietMount(unit,view){
  const index=sovietViews[unit?.model]?.[view]
  if(Number.isInteger(index))return hulls[unit.model].batteries[index]
}

// The two related destroyers share the gun views but have different launchers.
export const mk42Mount=unit=>['knox','adams','rommel'].includes(unit?.model)?hulls[unit.model].batteries[0]:undefined
export const mk42bMount=unit=>['adams','rommel'].includes(unit?.model)?hulls[unit.model].batteries[1]:undefined
export function steamMount(unit){
  if(unit?.model==='knox'||unit?.model==='adams')return hulls[unit.model].batteries.at(-1)
}

export function singleMount(unit){
  if(unit?.model==='rommel')return hulls.rommel.batteries[2]
  if(unit?.model==='brooke')return hulls.brooke.batteries[1]
  if(unit?.model==='california')return hulls.california.batteries[0]
}

export function singlebMount(unit){
  if(unit?.model==='california')return hulls.california.batteries[1]
}

// Both the CG-47 and Kidd have a gun before the rails. Virginia puts
// its launchers first. Only the forward group is the Photo subject.
export function mk26Mount(unit){
  const model=unit?.model
  if(model==='virginia')return hulls[model].batteries[0]
  if(model==='ticonderoga'||model==='kidd')return hulls[model].batteries[1]
}

// Kidd's galleries are staggered. California and Virginia have beam pairs.
const phalanxGallery=model=>model==='kidd'||model==='california'||model==='virginia'||model==='longbeach'
export function phalanxMount(unit,side){
  if(!phalanxGallery(unit?.model)||(side!==-1&&side!==1))return
  const stations=hulls[unit.model].batteries
  // On Long Beach the sided mounts are Mk 30s. The two Photo slots
  // instead select the lower aft and higher forward centreline guns.
  if(unit.model==='longbeach')return stations[side===-1?4:5]
  return stations.find(m=>m.side===side)
}

// Track the starboard forward launcher from the packed rig, so a change
// to the sponson in Blender moves the inspection point as well.
export function sparrowMount(unit){
  if(!['nimitz','forrestal','kittyhawk'].includes(unit?.model))return
  return hulls[unit.model].batteries.find(m=>m.side===1&&m.base[2]<0&&m.joint[0]===0)
}

// Both frigates carry the aft Sea Cat immediately after the bow gun.
export function seacatMount(unit){
  if(unit?.model==='type21'||unit?.model==='leander')return hulls[unit.model].batteries[1]
}

export function seadartMount(unit){
  if(unit?.model==='bristol')return hulls[unit.model].batteries[1]
}

// Each outboard group follows the main armament in the packed rig.
export function akStations(model){
  const count={kiev:8,kirov:8,kynda:4,grisha:1,kresta1:4,kresta2:4}[model]
  if(count)return hulls[model].batteries.slice(-count)
}
export function akMount(unit){
  return akStations(unit?.model)?.reduce((best,m)=>
    m.side!==-1&&(!best||m.base[2]<best.base[2])?m:best,undefined)
}

// The after gun on Grisha and the two waist stations on each Kresta.
export function twinStations(model){
  if(model==='grisha')return hulls[model].batteries.slice(1,2)
  if(model==='kresta1'||model==='kresta2')return hulls[model].batteries.slice(2,4)
}
export const twinMount=unit=>twinStations(unit?.model)?.find(m=>m.side!==-1)

// The 40 mm trunnions are at 1.55 m in cvbofors.py. The same ships
// also have open 20 mm mounts and enclosed or open 5-inch batteries.
const bofors=new Map()
export function boforsStations(model){
  if(!['essex','casablanca','cimarron','lst'].includes(model))return
  if(!bofors.has(model))bofors.set(model,hulls[model].batteries.filter(m=>m.joint[1]===1.55))
  return bofors.get(model)
}
export function boforsMount(unit){
  return boforsStations(unit?.model)?.reduce((best,m)=>
    m.side!==-1&&(!best||m.base[2]<best.base[2])?m:best,undefined)
}

// In north_atlantic.py the shuttered projectors are the last stations.
const lampCount=model=>model==='flower'?2:['tribal','river','z36'].includes(model)?1:0
export const lampMount=unit=>lampCount(unit?.model)?hulls[unit.model].batteries.at(-1):undefined

// The battery animation updates the hull position buffer in place. Use that
// same mesh for one close-up depth pass, without any duplicate pose work.
export function deckSun(renderer,sun){
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const shadow=sun.shadow
  shadow.mapSize.set(1024,1024)
  Object.assign(shadow.camera,{near:1,far:216})
  shadow.intensity=.96
  shadow.autoUpdate=false
  // Match the disk in atmosphere.js and its reflection on the ocean.
  const axis=new T.Vector3(-.55,.16,-.9).setLength(108)
  // Preserve the patrol key light on the small gun platforms. A grazing
  // sun would put the whole outboard battery in the flight deck's shadow.
  const patrol=new T.Vector3(-8,10,-5).setLength(108)
  const pose=new T.Matrix4()
  let previous,version
  return (root,point,view)=>{
    const close=view==='ak630'&&['kresta1','kresta2'].includes(root?.userData.naval)||
      !!sovietMount({model:root?.userData.naval},view)||
      (view==='phalanxPort'||view==='phalanxStarboard')&&phalanxGallery(root?.userData.naval)||
      view==='bofors'&&!!boforsStations(root?.userData.naval)||
      view==='seacat'&&!!seacatMount({model:root?.userData.naval})||
      view==='seadart'&&!!seadartMount({model:root?.userData.naval})||
      view==='mk10'&&!!mk10Mount({model:root?.userData.naval})||
      view==='mk10b'&&!!mk10bMount({model:root?.userData.naval})||
      view==='mk42'&&!!mk42Mount({model:root?.userData.naval})||
      view==='steam'&&!!steamMount({model:root?.userData.naval})||
      view==='mk42b'&&!!mk42bMount({model:root?.userData.naval})||
      view==='single'&&!!singleMount({model:root?.userData.naval})||
      view==='singleb'&&!!singlebMount({model:root?.userData.naval})||
      view==='mk26'&&!!mk26Mount({model:root?.userData.naval})
    const platform=view==='bridge'&&['kresta2','rommel'].includes(root?.userData.naval)||
      view==='aftPair'&&root?.userData.naval==='kirov'||
      view==='pairGallery'&&['kynda','kresta1','kirov'].includes(root?.userData.naval)||
      (view==='gallery'||view==='bowGallery'||view==='portGallery')&&root?.userData.naval==='kiev'
    const hull=root?.visible&&(platform||close||Object.hasOwn(covers,root.userData.naval))?root.children[0]:null
    if(previous&&previous!==hull)previous.castShadow=previous.receiveShadow=false
    sun.castShadow=!!hull
    if(hull){
      hull.castShadow=hull.receiveShadow=true
      // Virginia can switch map scale without changing the selected hull.
      const w=platform?18:close?9:34,h=platform?14:close?7:18
      const reframe=previous!==hull||shadow.camera.right!==w
      if(reframe){
        Object.assign(shadow.camera,{left:-w,right:w,top:h,bottom:-h})
        shadow.camera.updateProjectionMatrix()
        shadow.normalBias=close ? .012 : .057
        shadow.bias=close?-.00004:-.00022
      }
      // Photo orbit changes the eye, not the world-space depth map.
      // Repaint when a mount moves in place, the hull rocks or focus changes.
      hull.updateWorldMatrix(true,false)
      const positions=hull.geometry.attributes.position
      if(reframe||positions.version!==version||!pose.equals(hull.matrixWorld)||
         !point.equals(sun.target.position)){
        shadow.needsUpdate=true
        pose.copy(hull.matrixWorld)
        version=positions.version
      }
      // The close camera follows the ship while the light direction stays fixed.
      sun.target.position.copy(point)
      sun.position.copy(point).add(close||platform?patrol:axis)
    }else if(previous){
      sun.target.position.set(0,0,0)
    }
    previous=hull
  }
}

// Build only the crossing selected for this patrol. Use the same paint
// and wear hooks as the other historical hulls in the ocean renderer.
export function navalModel(unit){
  const asset=hulls[unit.model]
  const hull=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  const root=new T.Group()
  const sub=unit.kind==='sub'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:sub?.64:.78,metalness:sub?.1:.04})
  if(asset.batteries||asset.scanners){
    const parts=deckBatteries(root,hull,asset.batteries??[],asset.scanners,asset.lift)
    const count=lampCount(unit.model)
    if(count)root.userData.lamps=parts.slice(-count)
  }
  root.add(new T.Mesh(hull,material))
  root.userData.subFinish=sub
  const british=['type21','bristol','leander','tribal','river','flower','tclass'].includes(unit.model)
  const pacific=['gato','essex','casablanca','cimarron','lst'].includes(unit.model)?'us48':unit.model==='b1'?'japanese':null
  const soviet=['grisha','petya','kashin','kresta1','kresta2','kiev','kirov','kynda'].includes(unit.model)
  const german=unit.model==='viic'||unit.model==='z36'
  const cloth=asset.pin&&pennant(asset.pin,unit.model==='rommel'?'bundesmarine':pacific??(german?'cross':soviet?'soviet':british?'white':
    ['ticonderoga','nimitz','forrestal','kittyhawk','brooke','garcia','kidd','adams','knox','longbeach','california','virginia','belknap','leahy','emory','yellowstone'].includes(unit.model)))
  // These hulls end with the mount groups and their pedestals.
  // On Groznyy and Kiev the moving scanner follows the last battery. It uses
  // the same finish so paint stays attached as the aerial turns.
  // Any ship using the baked deck map must exclude its moving fittings.
  const enamel=!!covers[unit.model]||unit.model==='kidd'||!!mk42Mount(unit)||Object.hasOwn(sovietViews,unit.model)
  if(boforsStations(unit.model)||enamel)root.userData.mountStart=asset.batteries[0].range[0]
  if(covers[unit.model]){
    const cover=new T.DataTexture(gunzipSync(decode(covers[unit.model])),128,1024,T.RGFormat)
    cover.magFilter=cover.minFilter=T.LinearFilter
    cover.needsUpdate=true
    material.defines={ABYSS_STEEL:1}
    material.addEventListener('dispose',()=>cover.dispose())
    material.onBeforeCompile=shader=>{shader.uniforms.deckTop={value:cover}}
  }
  if(cloth){
    material.defines={...material.defines,ABYSS_GALLERY:1}
    if(enamel)material.defines.ABYSS_ENAMEL=1
    if(unit.model==='adams'||unit.model==='rommel')root.userData.adamsHull=true
    if(root.userData.adamsHull||unit.model==='kidd')material.defines.ABYSS_ESCORT_PAINT=1
    // Reuse the Atlantic steel finish to keep seams from dominating the freeboard.
    if(asset.lift||pacific||german||soviet||british||['rommel','kidd','adams','knox','longbeach','california','virginia','belknap','leahy','emory','yellowstone'].includes(unit.model))material.defines.ABYSS_ATLANTIC=1
    root.add(cloth.mesh)
    root.userData.animate=cloth.sample
  }
  root.userData.detail=near=>{
    hull.setDrawRange(0,(near?asset.triangles:asset.distant)*3)
    if(cloth)cloth.mesh.visible=near
  }
  return root
}

// Install after the shared hull shader. At a low viewing angle a wet shoulder
// catches the bright sky, while downward faces stay in shadow.
export function skySheen(root){
  const mat=root.children[0].material
  const previous=mat.onBeforeCompile
  const key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'|transit-sky'
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 transitEye=normalize(vViewPosition);
      vec3 transitRay=inverseTransformDirection(reflect(-transitEye,normal),viewMatrix);
      float transitRim=pow(1.-clamp(dot(normal,transitEye),0.,1.),3.);
      float wetSky=smoothstep(.01,.65,transitRay.y)*smoothstep(-.2,1.,yardPos.y);
      float glint=wetSky*(.22+.78*transitRim)*(.64+.52*mottling)*(1.-charred);
      #ifdef ABYSS_ATLANTIC
        // A thin wet line along rounded shoulders. Suppress flat plane flashes.
        glint*=.18+1.18*smoothstep(.08,.56,abs(yardNormal.x));
      #endif
      #ifdef ABYSS_STEEL
        // Share the hull's sky fill with pale markings and moving enamel
        // without applying hull-space weathering to those surfaces.
        float fillExcess=max(0.,min(outgoingLight.g,outgoingLight.b)-outgoingLight.r);
        float wall=upright*neutralPaint*(1.-charred);
        outgoingLight+=wall*fillExcess*vec3(.58,-.07,-.16);
      #endif
      #ifdef ABYSS_ESCORT_PAINT
        // Compress only the excess cyan from sky and rim light. Leave the
        // warm side, colourful gear and damaged paint under normal lighting.
        float cyan=max(0.,outgoingLight.g-outgoingLight.r);
        outgoingLight+=grey*(1.-charred)*cyan*vec3(.69,-.082,-.21);
        // An ivory radome picks up green from the low sky in shadow.
        // Pull just that excess toward white on bright painted fittings.
        float green=max(0.,outgoingLight.g-max(outgoingLight.r,outgoingLight.b));
        outgoingLight+=green*yardMount*grey*smoothstep(.55,.82,coat.g)*(1.-charred)*vec3(.57,-.34,.57);
      #endif
      #ifdef SUB_FINISH
        outgoingLight+=vec3(.075,.093,.106)*glint;
      #else
        outgoingLight+=vec3(.14,.105,.075)*glint;
      #endif
      #include <opaque_fragment>
    `)
  }
}
