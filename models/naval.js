import {loadShadow} from './load-shadow.js'
import {installFunnels} from './funnels.js'
import {fitDeckLights} from './lamps.js'
import {mountView,scheduledSite} from './scheduled-deck.js'
import {workingDeck} from './deck.js'
import refit from './refit.json' with {type:'json'}
import yard from './yard.json' with {type:'json'}
import {pennant} from './pennant.js'
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import hulls from './naval.json' with {type:'json'}

export const deckFocus=(unit,mode)=>mode==='mount'?mountView(unit)?.focus:
  mode==='pennant'?hulls[unit?.model]?.pin:
  (refit[unit?.model]??yard[unit?.model]?.deck)?.focus??scheduledSite(unit)?.focus

// Distance in metres at the default Photo zoom. Keep small motions readable
// while leaving orbit control with the player.
const closeViews={
  swiftsure:7,tango:7,resolution:8,sturgeon:9,losangeles:11,oscar:10,
  grisha:10,brooke:11,virginia:12,petya:12,kashin:14,kresta1:14,knox:13,belknap:14,leander:13,
  kynda:15,leahy:16,adams:15,longbeach:19,bristol:18,type21:15,california:17,garcia:17,
  huszar:9,novara:12,flower:10,river:10,tribal:11,z36:12,cimarron:9,lst:13,
  eclass:9,u27:9,tclass:9,viic:9,gato:9,b1:10,
  yellowstone:19,emory:20,ugra:20,edenton:18,spear:33,algol:31,
  tide:34,regent:33,hecla:19.5,
  amur:33,dubna:36,tarawa:27,iwojima:20,newport:24,
  narvik:16,nordkapp:20,whidbey:25,blackswan:14,bogue:23,u175:11,fletcher:16,enterprise:24,yamato:27,
  cavour:18,courbet:16,tegetthoff:20,
  kortenaer:20,bremen:18,tromp:14.8,suffren:16,fearless:21,
  kobben:6.55,type206:9.8,zwaardvis:13.5,
  iroquois:18,annapolis:19,stlaurent:14,restigouche:11.5,protecteur:15.8,
  skram:11.7,juel:10.4,wielingen:10,hamburg:16,zuiderkruis:21.3,
  daphne:8.1,agosta:6.9,rubis:4.95,redoutable:9.5,
  jeanne:27,tourville:16,leygues:13.6,durance:22,
  castle:7.8,island:14,hunt:8.6,hvid:23,agdlek:7.1,
  sierra:4.65,akula:4.32,
  clemenceau:42,slava:20,ouragan:40,estienne:5.8,descubierta:9.7,
  belo:4.74,coutinho:8.3,cacine:4.35,gabriel:20.5,
  kaiser:28.6,sliva:18.5,
  tarantul:6.65,osa:4.35,nanuchka:6.65,zhuk:7.35,stenka:10.3,turya:5.9,
  parchim:6.95,koni:8.1,kondor:7.7,frosch:13.45,polnocny:9.85,piast:7.85,
  nacken:4.85,vastergotland:4.36,stockholm:7.88,norrkoping:4.55,atle:16.3,
  helsinki:6.55,turunmaa:6.2,pohjanmaa:10.6,wodnik:9.38,p206f:7.5
}
// Relative to the deck preset. Face the workshop doors from astern and
// look past the foreground upright on the replenishment ship.
const detailYaw={stlaurent:-1.64,protecteur:.33,skram:-.38,juel:.37,wielingen:.19,hamburg:-.42,zuiderkruis:-.48,
  daphne:.08,agosta:.3,rubis:-.43,redoutable:-1.12,
  jeanne:.1,tourville:.12,leygues:-1.24,durance:-.55,
  castle:-1.12,hunt:-.72,agdlek:.48,sierra:-.66,akula:.82,
  clemenceau:-.35,slava:-.51,ouragan:-1.04,estienne:.25,descubierta:-.22,
  belo:-.59,coutinho:-.31,cacine:.64,gabriel:-.47,
  kaiser:-.3,sliva:2.85,
  tarantul:-.06,osa:-.18,nanuchka:-.08,zhuk:.69,stenka:-.16,turya:-.09,
  parchim:-.59,koni:-.23,kondor:.19,frosch:1.02,polnocny:-.52,piast:-.07,
  nacken:.13,vastergotland:.08,stockholm:2.89,norrkoping:-.59,atle:-1.32,
  helsinki:-.27,turunmaa:.14,pohjanmaa:-.3,wodnik:-.22,p206f:-.19}
export function deckYaw(unit,mode){
  if(mode==='mount')return mountView(unit)?.yaw??0
  return mode==='detail'?(detailYaw[unit.model]??scheduledSite(unit)?.yaw??0):0
}
export function deckDistance(unit,mode){
  if(mode==='mount')return mountView(unit)?.distance??6.65
  if(mode==='pennant')return 16.275
  return closeViews[unit.model]??scheduledSite(unit)?.distance??(unit.kind==='sub'?14.7:24.15)
}

// Build only the crossing selected for this patrol. Use the same paint
// and wear hooks as the other historical hulls in the ocean renderer.
export function navalModel(unit){
  const asset=hulls[unit.model]??yard[unit.model]
  const hull=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  const root=new T.Group()
  const sub=unit.kind==='sub'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:sub?.64:.78,metalness:sub?.1:.04})
  root.add(new T.Mesh(hull,material))
  root.userData.subFinish=sub
  const cloth=asset.pin&&pennant(asset.pin)
  const rig=asset.deck??refit[unit.model]
  const deck=workingDeck(rig)
  material.defines={...material.defines,ABYSS_GALLERY:1}
  // Model-specific load shadows include narrow rollers and tandem tow rigs.
  if(!['agosta','tourville','jeanne','clemenceau','ouragan','frosch','kondor'].includes(unit.model)&&rig.tracks.some(t=>t.radius)){
    // Bind directly to the animated chassis. Parked positions are exported
    // from the same stations that place the static Blender vehicles.
    const vehicles=deck.mesh.skeleton.bones.filter((_,i)=>!rig.tracks[i].radius&&rig.tracks[i+1]?.radius)
      .map(bone=>bone.position)
    const height=vehicles[0].y
    for(const [x,z] of rig.parking??[])vehicles.push(new T.Vector3(x,height,z))
    material.defines.DECK_VEHICLES=vehicles.length
    material.userData.vehicles=vehicles
    material.userData.deckClose={value:true}
  }
  const shadow=material.userData.vehicles?null:loadShadow(unit.model,root.children[0],deck.mesh.skeleton.bones)
  if(cloth)root.add(cloth.mesh)
  root.add(deck.mesh)
  const smoke=installFunnels(root.children[0],unit.model)
  const lamps=fitDeckLights(root,unit.model)
  let moving=true
  root.userData.animate=(t,pose)=>{
    if(!moving)return
    smoke?.sample(t)
    lamps?.sample(t,pose)
    cloth?.sample(t)
    deck.sample(t)
    shadow?.sample()
  }
  root.userData.detail=near=>{
    moving=near
    shadow?.detail(near)
    smoke?.detail(near)
    lamps?.detail(near)
    if(material.userData.deckClose)material.userData.deckClose.value=near
    hull.setDrawRange(0,(near?asset.triangles:asset.distant)*3)
    if(cloth)cloth.mesh.visible=near
    deck.mesh.visible=near||rig.distant>0
    deck.mesh.geometry.setDrawRange(0,(near?rig.triangles:rig.distant)*3)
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
    if(mat.userData.vehicles){
      shader.uniforms.vehicles={value:mat.userData.vehicles}
      shader.uniforms.deckClose=mat.userData.deckClose
      shader.fragmentShader='uniform bool deckClose; uniform vec3 vehicles[DECK_VEHICLES];\n'+shader.fragmentShader
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 transitEye=normalize(vViewPosition);
      vec3 transitRay=inverseTransformDirection(reflect(-transitEye,normal),viewMatrix);
      float transitRim=pow(1.-clamp(dot(normal,transitEye),0.,1.),3.);
      float wetSky=smoothstep(.01,.65,transitRay.y)*smoothstep(-.2,1.,yardPos.y);
      float glint=wetSky*(.22+.78*transitRim)*(.64+.52*mottling)*(1.-charred);
      #ifdef SUB_FINISH
        outgoingLight+=vec3(.075,.093,.106)*glint;
      #else
        outgoingLight+=vec3(.14,.105,.075)*glint;
      #endif
      #ifdef DECK_VEHICLES
        // In deck space the contact patch stays under the wheels through
        // pitch, yaw, pause and replay. Keep it off vertical sides and roofs.
        if(deckClose && abs(yardPos.y-vehicles[0].y)<.14 && yardNormal.y>.95 && pixel<.34){
          float clarity=1.-smoothstep(.08,.34,pixel);
          float shade=0.;
          for(int i=0;i<DECK_VEHICLES;i++){
            vec2 d=abs(yardPos.xz-vehicles[i].xz);
            if(d.x>2.4 || d.y>3.2)continue;
            vec2 edgeDist=max(d-vec2(.67,1.53),vec2(0.));
            float under=.73*(1.-smoothstep(.05,1.31,length(edgeDist)));
            vec2 tire=(d-vec2(1.,1.24))*vec2(1.,.78);
            float contactShade=1.-smoothstep(.07,.44,length(tire));
            shade=max(shade,under+(.95-under)*contactShade);
          }
          // Faint aggregate breaks up the gloss of uninterrupted non-skid.
          outgoingLight*=1.+.25*(flecks-.5)*nearSpecks;
          outgoingLight*=1.-shade*clarity;
        }
      #endif
      // Nearly black paint (010101) marks recessed wells in the Blender deck.
      // Suppress specular sky reflections on these shadowed faces.
      if(max(max(vColor.r,vColor.g),vColor.b)<.0005)outgoingLight*=.035;
      #include <opaque_fragment>
    `)
  }
}
