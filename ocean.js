import {flightPass} from './flight-pass.js'
import {kiteScene} from './kite-scene.js'
import {incomingContact} from './models/incoming-contact.js'
import {incomingPass} from './incoming-watch.js'
import {compassHold} from './compass-hold.js'
import {followTurn} from './follow-turn.js'
import {shingleBed} from './models/shingle-bed.js'
import {kelpBed} from './models/kelp-bed.js'
import {gannets} from './models/gannets.js'
import {atlanticChart,showAtlanticLife} from './models/patrol-life.js'
import {pod} from './models/pod.js'
import {shoal} from './models/shoal.js'
import {pinView,pinnedView} from './stationary-view.js'
import {weaponTrack} from './weapon-track.js'
import {weaponEffects} from './weapon-effects.js'
import {chaseWeapon} from './weapon-camera.js'
import {departureFilm} from './departure-film.js'
import {sediment} from './sediment.js'
import {regionalBed} from './regional-bed.js'
import {waterColumn} from './pressure.js'
import {surfaceLine,submergedLift,waveFreedom,wakeLift} from './hull-water.js'
import {oceanLight} from './ocean-light.js'
export {submergedLift} from './hull-water.js'
import {floorMesh} from './floor-mesh.js'
import {viewAngle} from './view-angle.js'
import {convoyHull,seaOrbit,seaRuler,formationFrame,formationPitch,formationExtent} from './formation.js'
import {renderScale} from './graphics.js'
import {writeSternPath} from './stern.js'
import {createCurrentTrail} from './current-trail.js'
import {chaseRounds} from './models/chase-rounds.js'
import {exteriorSubjects,sinkingDepth} from './playback.js'
import {waterBackdrop} from './water-backdrop.js'
import {marineSnow} from './marine-snow.js'
import {plumeOffsets} from './breach.js'
import {bridgeRise,orbitDistance,followPitch,submergedOrbit,transitOrbit} from './scale.js'
import {bowFoam,focusedBreaker} from './bow-foam.js'
import {wakeTrail} from './wake.js'
import {frontNorth,roughWater,extraSea} from './rough-water.js'
import {floatPose,eyeWave,seaShader as swell} from './float.js'
import {squall} from './squall.js'
import {coastRange} from './horizon.js'
import {regions,vesselFor} from './regions.js'
import {navalModel,skySheen} from './models/naval.js'
import {historical,patrolContact} from './historical.js'
import {shipEffects} from './ship-effects.js'
import {installGrounding} from './grounding-hull.js'
import {weatherHull} from './weathering.js'
import {skyShader} from './atmosphere.js'
import {escort} from './escort.js'
import {outpost} from './outpost.js'
import {leakBay,openBay} from './integrity.js'
import {crossingModel,showCrossing} from './models/crossing.js'
import {groupModel} from './group-models.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Wear eases over the tick stamped on the mark. An aligned pose has
// finished that tick even when the frame accumulator has reset to zero.
export function syncGrounding(boat,s,history,poseFraction){
  boat.userData.setGrounding?.(s.single?history?.grounding:null,s.time+poseFraction)
}

// Work in metres, relative to own ship. Batching static fittings keeps draw calls low.
function vessel(ship = false) {
  const root = new T.Group(), batches = new Map()
  function part(g, color, x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    if(!batches.has(color)) batches.set(color,[])
    batches.get(color).push(g)
  }
  const box=(c,w,h,l,...p)=>part(new T.BoxGeometry(w,h,l),c,...p)
  const rod=(c,r,h,...p)=>part(new T.CylinderGeometry(r,r,h,12),c,...p)
  const dark=0x20282c, grey=0x41494b, black=0x101820, white=0xc3cacc
  if(ship==='gannet'){
    // Gannet has a long raised casing, a raked two-tier sail with a painted
    // gull, a copper-red lower hull and an X-shaped stern silhouette.
    const slate=0x485256,oxide=0x913c27,ivory=0xe9dfc0
    const stations=[[-63,0],[-62.5,2.1],[-61,4.1],[-58,5.7],[-54,6.6],[-48,7.1],
      [-38,7.35],[13,7.35],[26,7.1],[36,6.4],[43,5.4],[52,3.2],[60,1.1],[63,0]]
    const curve=stations.map(([z,r])=>new T.Vector2(r,z))
    const arc=(start,end,color)=>part(new T.LatheGeometry(curve,60,start,end-start),color,0,0,0,Math.PI/2)
    arc(-1.39,1.39,oxide)
    arc(1.39,1.46,black)
    arc(1.46,2*Math.PI-1.46,slate)
    arc(2*Math.PI-1.46,2*Math.PI-1.39,black)
    for(const [z,r] of stations.slice(3,-2))
      part(new T.TorusGeometry(r,.045,6,64),black,0,0,z)
    for(const [y,h,w,l,z,c] of [[6.9,2.1,4,45,-6,slate],[7.95,.25,3.5,42,-6,dark],
        [8.9,3.7,3.2,16,-13,slate],[13,6,2.55,9.5,-16,dark],
        [16,.36,2.48,9.35,-16,ivory],[16.48,.61,2.43,9.2,-16,dark]]){
      const fairing=new T.CylinderGeometry(.94,1,h,48).scale(w,1,l)
      const p=fairing.attributes.position
      if(y>8)for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+p.getY(i)*.22)
      fairing.computeVertexNormals()
      part(fairing,c,0,y,z)
    }
    for(let j=-4;j<=4;j++){
      const theta=j*.205
      box(black,.51,.86,.28,2.42*Math.sin(theta),15,-15.56-9.08*Math.cos(theta),0,-theta*.5)
    }
    for(const [z,h,r] of [[-20,2.2,.24],[-17,4,.15],[-15,2.8,.31],[-12,1.2,.27]]){
      rod(black,r,h,0,16.7+h/2,z)
      rod(slate,r*1.28,.36,0,16.7+h,z)
    }
    for(const sign of [-1,1]){
      for(const wing of [-1,1])
        box(ivory,.17,.36,2.2,sign*2.44,13.28,-16+wing,.45*-wing)
      for(let i=0;i<40;i++){
        const z=-43+i*1.78
        box(black,.17,.31,1.28,sign*4,6.24,z)
      }
      box(slate,7,.58,4.3,sign*7.9,1.45,-39,0,-sign*.36)
      box(black,5,.13,2.8,sign*8.9,1.76,-38.68,0,-sign*.36)
    }
    for(let i=0;i<4;i++){
      const angle=(2*i+1)*Math.PI/4
      const fin=new T.BoxGeometry(7,.72,5.7)
      const p=fin.attributes.position
      for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)*(1-.07*p.getX(j))+.47*p.getX(j))
      part(fin,slate,7*Math.cos(angle),7*Math.sin(angle),49,0,0,angle)
    }
  } else if(ship){
    const red=0xb5442a,orange=0xe46924,navy=0x163b56,glass=0x183040,honey=0xf3c77e
    // Shape the stations of each strake. The bow narrows into a raked stem,
    // the beam carries aft into a broad transom, and the forecastle rises.
    function hull(length,beam,bands){
      let base=-beam*.26
      for(const [height,color] of bands){
        const g=new T.BoxGeometry(beam,height-base,length,2,1,48)
        const pos=g.attributes.position
        for(let i=0;i<pos.count;i++){
          const y=pos.getY(i)+(height+base)/2,z=pos.getZ(i)
          const fore=Math.max(0,-z/length*2-.48)/.52
          const aft=Math.max(0,z/length*2-.74)/.26
          pos.setXYZ(i,pos.getX(i)*(1-.99*fore**2-.22*aft**2),
            y+beam*.085*fore**3,z-(y-1)*.62*fore**2)
        }
        g.computeVertexNormals()
        part(g,color);base=height
      }
    }
    function mast(y,z,h){
      rod(white,.17,h,0,y+h/2,z)
      for(const side of [-1,1]){
        rod(white,.08,h*.72,side*.73,y+h*.35,z,0,0,side*.16)
        rod(dark,.044,3,side*1.65,y+h*.72,z)
      }
      box(white,4.6,.12,.23,0,y+h*.64,z)
      box(white,2.8,.32,.5,0,y+h*.89,z)
      rod(honey,.18,.3,0,y+h,z)
    }
    function bridge(width,y,z){
      box(white,width,2.7,5,0,y+1.35,z)
      box(white,width+.65,.22,5.6,0,y+2.75,z)
      for(let j=-5;j<=5;j++)
        box(glass,width/12,1.22,.14,j*width/11,y+1.79,z-2.5)
      for(let j=-1;j<=1;j++)box(glass,width+.12,1.22,1.35,0,y+1.79,z+j*1.54)
    }
    function rail(x,y,z,length){
      for(const h of [.42,1])box(white,.08,.08,length,x,y+h,z)
      for(let i=0;i<=length;i+=2)rod(white,.048,1,x,y+.5,z-length/2+i)
    }
    function tender(x,y,z){
      for(const d of [-3,3]){
        box(white,.2,3,.22,x,y+.4,z+d)
        box(white,3,.2,.22,x-Math.sign(x),y+1.9,z+d)
      }
      part(new T.SphereGeometry(1,16,8).scale(1.24,1.1,4.15),orange,x,y,z)
      box(white,1.75,.5,4.7,x,y+.77,z)
    }
    if(ship==='ferry'){
      hull(126,21,[[1.1,red],[7.5,navy],[7.94,orange],[9,white]])
      box(white,18.5,8,94,0,13,1)
      box(navy,18.6,1.85,94.1,0,14,1)
      for(let j=0;j<39;j++){
        for(const y of [10.8,14])
          box(j%7===1? honey:glass,18.65,1.23,1.78,0,y,-44+2.34*j)
      }
      box(white,20,.36,97,0,17,1)
      box(white,13,3,77,0,18.58,-4)
      box(white,18,3,18,0,18.6,-36)
      bridge(21,20,-43)
      mast(22.8,-42,10)
      for(let j=0;j<7;j++)box(glass,18.1,1.1,1.75,0,19,-43+2.4*j)
      for(const sign of [-1,1]){
        rail(sign*9.7,17,1,96)
        rail(sign*9.9,9,51,10)
        for(const z of [-16,-5,6,17])tender(sign*8.24,18.4,z)
        rod(white,.1,6,sign*6,25,-41)
      }
      for(const [y,height,color] of [[23,6,red],[26.3,.7,white],[27.8,2.3,dark]])
        part(new T.CylinderGeometry(1,1,height,20).scale(3.8,1,6.4),color,0,y,22+(y-23)*.18,.18)
      mast(17,44,8)
      for(let j=-5;j<=5;j++)box(glass,1.26,1.22,.14,j*1.55,19,-45)
      for(let j=0;j<26;j++)box(glass,13.1,1,1.55,0,18.95,-25+j*2.2)
      // Foredeck coaming and the vehicle deck doors aft.
      rod(white,.085,4,0,11.8,-57)
      box(navy,12,5.5,.1,0,11.8,48)
      for(const sign of [-1,1]){
        box(white,.1,4.8,.25,sign*5.63,11.8,48.08)
        box(white,.1,.95,11,sign*8.3,9.39,-50,0,sign*.18)
      }
    }else if(ship==='tug'){
      hull(37,11,[[.65,red],[2.9,black],[3.33,orange],[3.55,dark]])
      box(red,7.8,3.5,14,0,5.3,-4)
      box(white,8.35,.32,14.5,0,7,-4)
      bridge(7.4,7.15,-6)
      mast(10,-5,7)
      rod(dark,1.5,1.7,0,4.35,8)
      rod(orange,1.73,.3,0,5.24,8)
      for(const sign of [-1,1]){
        rail(sign*4.85,3.55,0,24)
        rail(sign*4,7,0,5)
        rod(black,.76,6,sign*2.9,9,1,.19)
        rod(orange,.78,.73,sign*2.9,10.6,1.32,.19)
        for(let j=0;j<7;j++){
          part(new T.TorusGeometry(.82,.34,8,16),black,sign*5.47,1.87,-8.8+j*3.64,0,Math.PI/2)
          box(glass,.12,.85,.95,sign*3.9,5.79,-9.5+j*1.8)
        }
        part(new T.TorusGeometry(.49,.12,8,16),orange,sign*3.8,7.95,-5.45,0,Math.PI/2)
      }
    }else{
      hull(110,18,[[1.6,red],[7,grey],[7.5,white]])
      box(white,14,8,16,0,11,32)
      bridge(17,15,28)
      box(dark,5,8,4,0,17,38)
      box(red,5.15,1,4.15,0,19,38)
      mast(18,30,10)
      for(let j=0;j<5;j++)for(const y of [10,13])
        box(glass,14.1,1.1,1.7,0,y,26+j*2.6)
      rod(white,.1,7,0,11.8,-49)
      for(const side of [-1,1]){
        tender(side*7.9,10,32)
        rail(side*8,7.5,43,10)
      }
      for(let i=-4;i<=1;i++)for(let j=-2;j<=2;j++)for(let k=0;k<2;k++){
        const color=[0x892e22,0x375c69,0x985830][(i+j+k+6)%3]
        box(color,2.8,2.42,9,j*3,8.77+k*2.5,i*10)
      }
    }
  } else {
    const profile=[[-52,0],[-51.7,1.9],[-51,3.1],[-50,4.1],[-49,4.65],[-47,5.3],[-44,5.75],[-38,6],[-25,6.1],[12,6.1],[21,5.95],[28,5.55],[34,4.88],[39,3.84],[46,1.8],[50,1],[53,.6],[54,0]]
    const points=profile.map(([z,r])=>new T.Vector2(r,z))
    part(new T.LatheGeometry(points,80),dark,0,0,0,Math.PI/2)
    for(const [z,r] of profile.slice(5,-3))
      part(new T.TorusGeometry(r,.032,5,80),black,0,0,z)
    box(grey,3.6,.78,55,0,5.84,-8)
    for(let i=0;i<40;i++)for(const s of [-1,1])
      box(black,.13,.26,.66,s*2.54,5.5,-29+i*1.18,0,0,-s*.43)
    for(const z of [-28,-23,4,17]) {
      rod(black,1,.18,0,6.23,z)
      rod(grey,.83,.22,0,6.23,z)
    }
    // Faired sail, bridge windows and retractable fittings.
    for(const [y,h,w,l,c] of [[6.3,1,2,7,dark],[10,8,1.65,6.5,dark],[14,.25,1.7,6.5,grey]]){
      part(new T.CylinderGeometry(.94,1,h,44).scale(w,1,l),c,0,y,-13)
    }
    for(let j=-3;j<=3;j++) box(black,.29,.52,.26,j*.32,13.4,-19.21+j*j*.15)
    for(const [z,h,r] of [[-15,3,.22],[-13,4,.12],[-12,2,.29],[-10,4.5,.065]]){
      rod(black,r,h,0,14+h/2,z)
      rod(grey,r*1.17,.4,0,14+h,z)
    }
    for(const s of [-1,1]){
      box(dark,7,.46,3,s*4,10.55,-13,0,-s*.12)
      box(grey,7,.14,.23,s*4,10.56,-14.5,0,-s*.12)
      box(dark,7,.52,4,s*5,0,40,0,-s*.26)
      box(dark,.62,7,4,0,s*5,40,s*.26)
      for(let j=0;j<8;j++)box(white,.045,.13,j%2?.27:.48,s*5.77,1.45+j*.31,-35,0,0,-s*.47)
    }
    rod(black,.55,2,0,0,54,Math.PI/2)
  }
  batches.forEach((geos,color)=>{
    root.add(new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,roughness:.52})))
  })
  return root
}

const common = `
uniform float t, storm, speed, water, sink, aerial, extent;
uniform bool regionalSea,wetEye;
uniform bool scenicSea;
uniform vec4 lensPlane;
varying vec3 p;
uniform sampler2D noiseField;
float n(vec2 v){
 vec2 a=floor(v), f=fract(v); f=f*f*(3.-2.*f);
 return texture2D(noiseField,(a+f+.5)/512.).r;
}
float fb(vec2 v){
 // Rotate successive octaves to avoid coherent horizontal bands.
 mat2 turn=mat2(.8,.6,-.6,.8);
 float a=.54*n(v);
 v=turn*v*2.1;
 a+=.27*n(v);
 v=turn*v*2.09;
 return a+.13*n(v)+.06*n(turn*v*2.07);
}
uniform vec2 lightAxis,shaftOrigin;
uniform vec4 waterTint;
vec3 deep(vec3 d){
 // Project the sky onto the plane perpendicular to the refracted light.
 // Two scales of broken shafts share one vanishing direction.
 vec2 side=vec2(lightAxis.y,-lightAxis.x);
 float facing=dot(lightAxis,d.xz);
 float u=dot(side,d.xz);
 float v=.83*facing-.56*d.y;
 float scatter=smoothstep(-.83,1.,.56*facing+.83*d.y);
 vec2 uv=vec2(u,v)/(1.21-.59*d.y);
 // Slide the light pattern past the observer in metres. Its broadest
 // shapes sit farther away than the broken strands in the foreground.
 vec2 eye=shaftOrigin+vec2(dot(side,cameraPosition.xz),
   .83*dot(lightAxis,cameraPosition.xz)-.56*(cameraPosition.y-water));
 float broad=n((uv+eye/420.)*vec2(6.,2.8)+t*vec2(.034,-.018));
 float fine=n((uv+eye/260.)*vec2(24.,4.)+vec2(t*.064,1.9));
 float threads=n((uv+eye/185.)*vec2(64.,6.)-vec2(t*.096,.41));
 // Direct light loses contrast faster than diffuse skylight with depth.

 float gap=smoothstep(.22,.82,broad);
 float veils=(.16+.84*gap)*(.19+.58*fine+.23*threads);
 float column=exp(2.65*min(0.,d.y-.14));
 vec3 base=mix(vec3(.004,.019,.041),vec3(.039,.29,.378),column);
 vec3 diffuse=vec3(.055,.143,.16)*smoothstep(-.46,.54,d.y);
 vec3 rays=vec3(.175,.293,.322)*veils*scatter*(.23+.77*column);
 // A soft forward lobe keeps the midwater legible below the shafts.
 vec3 glow=vec3(.014,.061,.084)*scatter*column*(.54+.46*broad);
 // Cool the bright upper water while preserving contrast against the keel.
 float midwater=smoothstep(-.10,.18,d.y)*(1.-smoothstep(.24,.53,d.y));
 vec3 grade=mix(vec3(1.),vec3(.78,.78,1.06),midwater);
 return (base+diffuse+glow)*waterTint.rgb*grade+rays*waterTint.a;
}
${skyShader}
// Keep the water contribution until the true atmospheric horizon.
vec3 marineHaze(vec3 horizon,float distanceM){
 // The scenic sky starts just beyond a 2 km grid. Spread its transition
 // over the remaining view instead of compressing it into a few pixels.
 float endM=scenicSea?6000.:40000.;
 return mix(mix(vec3(.16,.22,.26),horizon,.56),horizon,smoothstep(2000.,endM,distanceM));
}
`
// Away from the waterline, a ray/water intersection avoids drawing a displaced
// grid edge-on. Refine once against actual wave height. Retain displaced geometry
// for surface silhouettes and close crossings.
const surface = common+swell+`
uniform bool fastWater;
uniform int hullCount, breakerIndex;
uniform vec4 hulls[3];
uniform vec3 wakeProfile[3];
// Four ten-second stern samples per civilian hull. XY is in metres in
// the current stern frame, Z holds the old speed as a foam strength.
uniform vec3 sternPath[12];
float rippleNoise(vec2 v){
 if(!fastWater)return fb(v);
 // Two resolved octaves plus the mean of the two omitted ones.
 return .54*n(v)+.27*n(mat2(.8,.6,-.6,.8)*v*2.1)+.095;
}
vec3 reflectedSky(vec3 r){
 if(!fastWater)return sky(r);
 // Keep the dome's horizon and solar halo. Average the cloud layers
 // reflected in small facets without changing the sky above the water.
 float h=max(0.,r.y);
 float mu=max(0.,dot(r,normalize(vec3(-.55,.16,-.9))));
 vec3 glow=vec3(1.,.58,.25)*pow(mu,24.)*(1.-storm);
 vec3 horizon=vec3(.98,.78,.65)*(1.-.47*storm)+.5*glow;
 vec3 air=mix(vec3(.65,.72,.78),vec3(.19,.31,.43),1.-exp(-h*3.7));
 return mix(horizon,mix(air,vec3(.20,.25,.30),storm)+.4*glow,1.-exp(-h*10.));
}
float washTrail(int index,vec2 p,float beam,float motion,float detail){
 float best=0.;
 vec3 a=vec3(0.,0.,motion);
 for(int j=0;j<4;j++){
   vec3 b=sternPath[4*index+j];
   vec2 line=b.xy-a.xy;
   float u=clamp(dot(p-a.xy,line)/max(.001,dot(line,line)),0.,1.);
   float age=(float(j)+u)*.25;
   float side=length(p-mix(a.xy,b.xy,u));
   float width=beam*.58+1.5+age*17.;
   float wash=1.-smoothstep(0.,width,side);
   float edge=1.-smoothstep(.1,3.5+age*2.,abs(side-width*(.8+.36*detail)));
   float decay=1.-smoothstep(.04,1.,age);
   best=max(best,(.96*wash+.5*edge)*mix(a.z,b.z,u)*decay);
   a=b;
 }
 return best*smoothstep(-5.,3.,p.y);
}
void main(){
 vec3 d=normalize(p-cameraPosition);
 vec3 pos=p;
 #ifdef DEEP_VIEW
   vec3 haze=deep(d);
   float dy=water-cameraPosition.y;
   if(d.y<=dy/600.){gl_FragColor=vec4(haze,1.);return;}
   vec3 plane=cameraPosition+d*(dy/d.y);
   pos=cameraPosition+d*((dy+sea(plane.xz).x)/d.y);
 #endif
 vec2 uv=pos.xz;
 vec2 chartPos=worldWater(uv);
 // Break up the repeating slope field over kilometre-wide views. Advect
 // only the distant shading sample, leaving geometry and hull wakes fixed.
 vec2 samplePoint=uv;
 // Aerial framing looks down from above water. The deep dome cannot
 // enter this path, so omit the distant surface noise there.
 #ifndef DEEP_VIEW
 if(aerial>1.){
   vec2 current=chartPos*.008+vec2(.006,-.011)*t;
   vec2 drift=vec2(fb(current),fb(current+vec2(71.,8.)))-.5;
   // Deflect short crest lines in different directions across gusts.
   vec2 gustCell=chartPos*.014+vec2(.021,-.038)*t;
   vec2 chop=vec2(n(gustCell),n(gustCell+vec2(33.,11.)))-.5;
   samplePoint+=mat2(seaFrame.z,-seaFrame.w,seaFrame.w,seaFrame.z)*(drift*78.+chop*32.);
 }
 #endif
 vec4 h=seaAt(samplePoint,chartPos);
 float detail=rippleNoise(chartPos*1.8+t*.48);
 float farWater=smoothstep(65.,270.,distance(pos,cameraPosition));
 vec2 ripple=vec2(detail-.5,rippleNoise(chartPos*2.5-t*.47)-.5);
 #ifndef DEEP_VIEW
 // Estimate the water surface covered by one fragment, including foreshortening.
 // Keep the displaced mesh and buoyancy phases intact. Suppress the smallest
 // reflected facets first, before the nonlinear Fresnel and sunlight terms.
 float unresolved=0.;
 // Local XY maps to world XZ, so the underside is the front face.
 bool wetFace=lensPlane.w>0.?gl_FrontFacing:wetEye;
 if((fastWater||aerial>1.)&&!wetFace){
   float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
   unresolved=smoothstep(.15,1.35,footprint);
   ripple*=1.-.78*unresolved;
 }
 #endif
 vec2 slope=h.yz+ripple*(.71-.52*farWater);
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
 vec3 r=reflect(d,N);
 float f=pow(1.-abs(dot(N,d)),4.);
 vec3 c;
 #ifndef DEEP_VIEW
 if(wetFace){
   vec3 haze=deep(d);
 #endif
   c=haze*(.72+.65*detail)+vec3(.12,.28,.3)*sink*pow(max(0.,dot(r,normalize(vec3(-.4,-.65,-.65)))),6.);
   // Reuse the crest curvature and ripple field to break light into short
   // glints on the underside of the sea. Attenuate with the same water path.
   float glint=smoothstep(.74,1.04,detail+.74*h.w+.10*h.x);
   c+=vec3(.34,.49,.54)*glint*sink*smoothstep(.02,.23,d.y);
   c=mix(haze,c,exp(-distance(pos,cameraPosition)*.009));
 #ifndef DEEP_VIEW
 }else{
   c=mix(vec3(.017,.094,.126)+vec3(.02,.045,.054)*h.x,reflectedSky(r),.15+.72*f);
   float foam=0.,contact=0.,shelter=0.;
   // Tracks without published motion displace water but leave no trailing foam.
   for(int i=0;i<hullCount;i++){
     vec4 hull=hulls[i];
     vec2 dp=uv-hull.xy;
     // The longest wash extends 310 m astern and 115 m sideways
     // (331 m diagonally). The straight tail ends at 190 m.
     float reach=hull.w+350.;
     if(dot(dp,dp)>reach*reach)continue;
     float cs=cos(hull.z),sn=sin(hull.z);
     float along=dot(dp,vec2(sn,cs))/hull.w;
     float lateral=dot(dp,vec2(cs,-sn));
     float side=abs(lateral);
     float beam=wakeProfile[i].x;
     float motion=wakeProfile[i].y;
     float astern=(along-1.)*hull.w;
     if(wakeProfile[i].z>0.){
       // Keep airborne spray distinct from hull wash in the group view.
       if(aerial>1.){
         vec2 gap=vec2(side,max(0.,abs(along)-.82)*hull.w);
         shelter=max(shelter,1.-smoothstep(beam+20.,beam+123.,length(gap)));
       }
       if(astern> -5.&&astern<310.&&side<115.)
         foam+=washTrail(i,vec2(lateral,astern),beam,motion,detail);
     }else{
       float tail=smoothstep(-8.,6.,astern)*(1.-smoothstep(15.,65.+125.*motion,astern));
       float spread=beam*.58+max(0.,astern)*.145;
       float wash=1.-smoothstep(0.,spread+1.,side);
       float curl=1.-smoothstep(.2,4.5,abs(side-spread));
       foam+=motion*tail*(.75*wash+.45*curl);
     }
     float edge=beam*(1.-.99*pow(max(0.,-along-.48)/.52,2.));
     float band=1.-smoothstep(.85,1.08,abs(along));
     float grazing=(1.-smoothstep(.04,.28,abs(d.y)))*smoothstep(6.,10.,beam);
     float waterline=band*(1.-smoothstep(0.,4.+3.6*grazing*motion,abs(side-edge)));
     // Breaking bow wave fans aft, leaving irregular pockets of clear water.
     float shoulder=abs(side-edge-1.6-max(0.,along+.91)*beam*.65);
     float bow=smoothstep(-1.06,-.83,along)*(1.-smoothstep(-.8,-.15,along));
     foam+=bow*motion*(1.-smoothstep(.1,2.+beam*.38,shoulder))*(.37+.35*detail);
     float rim=.39+.42*motion+.35*(detail-.5);
     if(aerial>1.&&wakeProfile[i].z>0.)rim*=mix(.14,1.,smoothstep(0.,.55,motion));
     if(i==breakerIndex)rim*=1.-motion*mix(.65,.22,smoothstep(-.46,.65,along));
     // Less white water along the low, rounded Oberon casing.
     if(wakeProfile[i].z<0.)rim*=.54;
     foam+=waterline*rim;
     contact=max(contact,band*(1.-smoothstep(beam,beam+11.,side)));
   }
   // A broken dark band anchors the hull while bright wash remains local.
   c*=1.-contact*(.57-.38*detail);
   float streak=n(chartPos*vec2(.49,2.4)+t*.29);
   if(fastWater||aerial>1.){
     // Replace isolated flecks with broader patches on the same moving crest.
     // Keep the original waterline and wake breakup immediately beside ships.
     float blend=unresolved*(1.-min(1.,contact+foam));
     float patches=n(chartPos*vec2(.24,.48)+t*.14);
     detail=mix(detail,.5+.42*(patches-.5),.72*blend);
     streak=mix(streak,.5,.7*blend);
   }
   float crest=smoothstep(.016,.155,h.w);
   // At convoy altitude unresolved crests form repeating bands. Shape
   // whitecaps with wind patches in chart space without weakening wakes.
   float wind=.5;
   if(aerial>1.){
     wind=fb(chartPos*vec2(.003,.006)+vec2(t*.008,0.));
     crest*=.22+.55*wind;
     detail=mix(.44,detail,.42)+.24*(wind-.5);
   }
   float lace=detail+.21*(streak-.45)+foam*.85+crest*.28+max(0.,h.x-.65)*.11;
   // Break up wind streaks in world space, preserving the near-hull wash.
   float gust=seaBand(chartPos)*(1.-min(1.,contact+foam));
   if(front.y>0.&&aerial<=1.){
     float streaks=n(chartPos*vec2(.021,.078)+vec2(0.,-.26*t));
     c*=1.-.09*gust;
     lace+=gust*crest*(.24*smoothstep(.34,.83,streaks)-.019);
   }
   float whitecap=smoothstep(.77,1.27,lace);
   vec3 lightDirection=normalize(vec3(-.55,.16,-.9));
   float exponent=mix(235.,62.,unresolved);
   float sparkle=pow(max(0.,dot(r,lightDirection)),exponent)*(exponent/235.)*(1.-storm);
   float scatter=max(0.,h.x)*pow(1.-max(0.,N.y),.55);
   c+=vec3(.018,.126,.117)*scatter+vec3(1.,.73,.49)*sparkle;
   c+=vec3(.012,.093,.098)*crest*smoothstep(-.35,1.9,h.x);
   c=mix(c,vec3(.85,.91,.91)*(.76+.24*streak),whitecap);
   float sun=max(0.,dot(d.xz,normalize(vec3(-.55,.16,-.9)).xz));
   vec3 horizon=vec3(.98,.78,.65)*(1.-.47*storm)+vec3(1.,.58,.25)*.5*pow(sun,24.)*(1.-storm);
   // A distant pixel spans many facets. Fade to their average before haze.
   // Preserve the local wash before applying distance haze.
   float disturbed=min(1.,contact+foam);
   c=mix(c,vec3(.16,.22,.26)+.14*horizon,farWater*(.72-.54*disturbed));
   if(aerial>1.){
     c*=mix(vec3(.65,.84,.9),vec3(.93,1.17,1.24),smoothstep(.16,.87,wind));
     // At kilometre scale the distance blend erases much of the difference
     // between a breaking crest and a ship's wake. Keep the wake on top.
     float openSea=1.-smoothstep(.03,.35,disturbed);
     if(front.y>0.){
       float capPatch=n(chartPos*vec2(.012,.035)+vec2(.06,-.16)*t);
       float rough=gust*openSea;
       float squall=fb(chartPos*vec2(.004,.007)+vec2(.018,-.03)*t);
       float breaks=smoothstep(.32,.74,wind*.19+capPatch*.37+squall*.44);
       c*=1.-rough*(.18+.15*(1.-wind));
       // Leave a broken apron of spindrift below the highest crest tips.
       float spray=n(chartPos*vec2(.046,.091)-vec2(.09,.24)*t);
       float lip=smoothstep(.045,.42,crest+.22*(spray-.5));
       float froth=.38*lip+.19*smoothstep(.49,.83,capPatch+.28*(spray-.5));
       c+=vec3(.32,.43,.46)*rough*breaks*froth*(1.-.88*shelter);
     }
     c+=vec3(.24,.32,.34)*min(1.,foam);
   }
   float range=distance(cameraPosition,pos)/aerial;
   // Separate hazy open water from sky below the distant skyline.
   if((regionalSea||scenicSea)&&aerial<=1.)horizon=marineHaze(horizon,range);
   c=mix(c,horizon,smoothstep(190.,1900.,range));
 }
 // Limit the meniscus highlight to the clipped face, about two pixels.
 if(lensPlane.w>0.){
   float edge=gl_FragCoord.z;
   float rim=1.-smoothstep(0.,min(.04,2.*fwidth(edge))+.000001,edge);
   c=mix(c,vec3(.55,.78,.82),.24*rim);
 }
 #endif
 gl_FragColor=vec4(c,1.);
}`
// Two independent world-space effects. A cloud remains at the reported
// impact, while newly shed bubbles follow the moving boat.
// Short-lived air disturbance for the launch cue. Decorative particles only.
function departureFoam(scene){
 const count=560,xyz=new Float32Array(count*3)
 const geometry=new T.BufferGeometry()
 const position=new T.BufferAttribute(xyz,3)
 geometry.setAttribute('position',position)
 const opacity={value:0}
 const foam=new T.Points(geometry,new T.ShaderMaterial({
   uniforms:{opacity},transparent:true,depthWrite:false,
   vertexShader:`
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*p;
       gl_PointSize=clamp((28.+24.*sin(float(gl_VertexID)*5.2))/max(1.,-p.z),1.,12.);
     }`,
   fragmentShader:`
     uniform float opacity;
     void main(){
       vec2 q=gl_PointCoord*2.-1.;
       float d=dot(q,q);
       float rim=exp(-abs(d-.5)*7.);
       float sparkle=exp(-14.*dot(q+vec2(.2,.4),q+vec2(.2,.4)));
       gl_FragColor=vec4(.71,.91,1.,opacity*(1.-smoothstep(.65,1.,d))*(.18+rim*.6+sparkle));
     }`
 }))
 foam.frustumCulled=false
 scene.add(foam)
 return (b,time,bow=-42,lift=0)=>{
   const age=time-b?.departure
   foam.visible=Number.isFinite(b?.departure)&&b.departure>=0&&age>=0&&age<4
   if(!foam.visible)return
   for(let i=0;i<count;i++){
     const f=i/count,phase=i*2.39996
     const r=(.12+f*.65)*(1+age*1.2)
     position.setXYZ(i,Math.cos(phase)*r,lift-1+age*(.5+f*1.3)+Math.sin(phase)*r,
       bow-(.3+age*2.3)*(1+Math.sin(i))+.24*Math.cos(phase))
   }
   position.needsUpdate=true
   opacity.value=.82*(1-age/4)
 }
}

function damagePlume(scene,burstOnly=false){
 const burstCount=1300,perBay=960,count=burstCount+(burstOnly?0:3*perBay)
 let seed=113
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const points=new Float32Array(count*3),traits=new Float32Array(count*4)
 for(let i=0;i<count;i++){
   const a=random()*Math.PI*2,y=2*random()-1,r=Math.sqrt(1-y*y)
   points.set([r*Math.sin(a),y,r*Math.cos(a)],i*3)
   // 0 for air, 1 for scattered spray, 2 for the suspended cloud
   traits.set([random(),random(),random(),i>=burstCount?-Math.floor((i-burstCount)/perBay):i<110?2:1],i*4)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(points,3))
 geometry.setAttribute('traits',new T.BufferAttribute(traits,4))
 const uniforms={
   trail:{value:Array.from({length:8},()=>new T.Vector4())},
   emissions:{value:new Float32Array(27)},phase:{value:0},radius:{value:0},
   source:{value:Array.from({length:3},()=>new T.Vector3())},impact:{value:new T.Vector3()},
   age:{value:99},clock:{value:0},resolution:{value:0},level:{value:0},flowTime:{value:new Float32Array(3)},sealed:{value:new Float32Array(3)}
 }
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:`
   attribute vec4 traits;
   uniform vec3 source[3],impact;
   uniform vec4 trail[8];
   uniform float emissions[27],phase,radius;
   uniform float age,clock,resolution,level,flowTime[3],sealed[3];
   varying float opacity,kind,flash,mist;
   void main(){
     kind=traits.w;
     mist=0.;
     flash=exp(-age*3.);
     vec3 center;
     float size;
     if(kind<.5){
       int bay=int(-kind);
       kind=0.;
       float f=fract(traits.x+clock/7.);
       float life=f*7.;
       int i=min(6,int(life));
       vec4 history=mix(trail[i],trail[i+1],fract(life));
       // Read the air released at birth. Sealing the hole must not
       // shrink bubbles already several seconds above the boat.
       float birth=max(0.,life-phase);
       int slot=int(ceil(birth))*3+bay;
       float power=radius>0.?emissions[slot]:1.;
       float side=position.x<0.?-1.:1.;
       // Start at the torn plating on each shoulder of the casing.
       float push=1.-exp(-life*2.6);
       float spread=.22+life*(.34+.65*traits.z);
       float eddy=life*2.6+float(bay)*2.1;
       vec3 local=position*spread;
       local.x+=side*(radius*.80+push*.72)+push*sin(eddy+position.z)*.73;
       local.z+=push*cos(eddy*.72+position.y)*.66;
       local.y+=life*(2.85+1.6*traits.z)+.55*push-radius*.4;
       local.z+=source[bay].z;
       float c=cos(history.w),sn=sin(history.w);
       local.xz=mat2(c,-sn,sn,c)*local.xz;
       center=vec3(source[bay].xy,0.)+history.xyz+local;
       mist=step(.89,traits.y);
       size=mix(.09+.49*traits.y*traits.y+.065*f,1.2+2.8*traits.z,mist)*power;
       opacity=(1.-smoothstep(.44,1.,f))*min(1.,power);
       if(radius<=0.)opacity*=smoothstep(0.,.55,flowTime[bay]-life)*smoothstep(-.25,.05,life-sealed[bay]);
       opacity*=1.-.46*f;
     }else{
       float dt=min(age,9.);
       float spread=1.-exp(-dt*1.8);
       center=impact+position*(1.+traits.y*(5.+spread*15.)+dt*1.5);
       // Irregular lobes of entrained air lift away from the casing.
       float lift=pow(traits.x,3.)*(10.+3.*spread);
       center.y+=dt*(1.+traits.z*2.2)+lift;
       center.xz+=vec2(sin(lift*.65),cos(lift*.42))*(lift*.36);
       center.z+=.32*lift+position.z*traits.z*4.;
       opacity=(1.-smoothstep(1.,7.,dt+traits.y*2.))*(kind>1.5?1.:.6);
       size=kind>1.5?7.+traits.z*5.+spread*(6.+traits.z*12.):.1+traits.z*.62;
     }
     vec4 eye=viewMatrix*vec4(center,1.);
     float dist=length(eye.xyz);
     opacity*=(1.-smoothstep(120.,420.,dist))*smoothstep(0.,1.,level-center.y);
     float pixels=size*resolution/max(1.,-eye.z);
     if(kind<.5)opacity*=min(1.,pixels*pixels);
     // Small air pockets otherwise snap to bright single pixels at low
     // resolution. Spread the same coverage over a soft footprint.
     if(kind==1.&&radius>0.&&pixels<3.){
       mist=2.;
       opacity*=pixels*pixels/9.;
       pixels=3.;
     }
     gl_PointSize=clamp(pixels,1.,152.);
     gl_Position=opacity<.001?vec4(2.,2.,2.,1.):projectionMatrix*eye;
   }`,
   fragmentShader:`
   varying float opacity,kind,flash,mist;
   void main(){
     vec2 p=2.*gl_PointCoord-1.;
     float d=dot(p,p);
     if(d>1.)discard;
     if(kind>1.5){
       vec3 cloud=mix(vec3(.17,.36,.41),vec3(.59,.81,.83),flash);
       gl_FragColor=vec4(cloud,.085*opacity*pow(1.-d,2.));
     }else{
       if(mist>.5){
         float soft=1.-d;
         gl_FragColor=vec4(.49,.8,.84,opacity*(mist>1.5?.86:.105)*soft*soft);
       }else{
         float edge=smoothstep(.16,.84,d);
         float glint=1.-smoothstep(.02,.21,dot(p+vec2(.23,.5),p+vec2(.23,.5)));
         float sky=clamp(.55-.6*p.y,0.,1.);
         vec3 tint=mix(vec3(.19,.51,.6),vec3(.77,.94,.98),sky);
         gl_FragColor=vec4(tint+glint*.34,opacity*(.22+edge*.45+glint*.76)*(1.-smoothstep(.79,1.,d)));
       }
     }
   }`
 })
 const plume=new T.Points(geometry,material)
 plume.frustumCulled=false
 const light=new T.PointLight(0xb4e3ff,0,74,1.7)
 scene.add(plume,light)
 // A detached cloud has no leaking compartments, hull flash or camera shake.
 if(burstOnly)return (anchor,age,locate,water,height)=>{
   plume.visible=!!anchor&&age>=0&&age<7
   if(!plume.visible)return
   locate(uniforms.impact.value,anchor)
   // Spray is visible above the surface for the splash only. The shock
   // cloud below Sable remains clipped at the waterline.
   uniforms.level.value=anchor.depth===0?water+14:water
   uniforms.age.value=age
   uniforms.resolution.value=height*1.16
 }
 // One draw call per vessel. Keep independent birth and sealing times
 // so a second leak never restarts the first stream.
 const opened=[null,null,null],closed=[null,null,null],offset=plumeOffsets
 let strike=null,last=-1
 return function update(model,unit,s,when,water,t,height,systems,history,fraction=0){
   plume.visible=false
   light.intensity=0
   if(!unit||!model?.visible){strike=null;opened.fill(null);closed.fill(null);return 0}
   const bay=leakBay(systems)
   const z=offset[bay]??0
   const top=history?(vesselFor(s.battle.c,'Sable')?.beam??10)*.5:7.5
   if(s.time<last){opened.fill(null);closed.fill(null)}
   if(s.time<last||when!==strike?.stamp)strike=null
   last=s.time
   const put=(v,x,y,z)=>v.set(x,y,z).applyEuler(model.rotation).add(model.position)
   if(!strike&&when>=0&&s.time>=when&&s.time-when<7){
     const pose=history?.atImpact(when)??s
     const incoming=unit===s&&s.battle?.incoming
     const point=incoming?.phase==='hit'&&incoming.at===when&&model.userData.incomingContact
     const p=point?put(new T.Vector3(),point.x,point.y,point.z):put(new T.Vector3(),0,history?top+.5:6.4,z)
     p.applyAxisAngle(up,-pose.heading*Math.PI/180)
     strike={stamp:when,t:t-(s.time-when),x:pose.x+p.x,y:pose.y-p.z,depth:water-p.y+pose.depth-s.depth}
   }
   // Own leaks use the same time as the recorded positions. A camera
   // change must never give an old impact a fresh flash.
   const now=history?s.time+fraction:t
   const age=strike?(history?now-when:t-strike.t):99
   let first=3,end=0
   uniforms.radius.value=history?top:0
   uniforms.phase.value=fraction
   history?.profile(uniforms.emissions.value)
   for(let i=0;i<3;i++){
     if(history){
       closed[i]=history.closed[i]??null
       opened[i]=history.opened[i]??(closed[i]!==null&&now-closed[i]<7?closed[i]-7:null)
     }else if(openBay(systems,i)){
       opened[i]??=t-(i===bay&&s.time-when<5?0:7)
       closed[i]=null
     }else if(opened[i]!==null){
       closed[i]??=t
       if(t-closed[i]>=7)opened[i]=null
     }
     const active=opened[i]!==null
     if(active){first=Math.min(first,i);end=i+1}
     uniforms.flowTime.value[i]=active?now-opened[i]:-1
     uniforms.sealed.value[i]=closed[i]===null?-1:now-closed[i]
     put(uniforms.source.value[i],0,top,offset[i])
   }
   if(!end&&age>=7)return 0
   // Contiguous bay batches skip the expired cloud and dormant outer bays.
   const start=age<7?0:burstCount+first*perBay
   geometry.setDrawRange(start,burstCount+end*perBay-start)
   if(strike){
     const p=uniforms.impact.value.set(strike.x-s.x,water-strike.depth,s.y-strike.y)
     p.applyAxisAngle(up,s.heading*Math.PI/180)
     light.position.copy(p);light.position.y+=3
     light.intensity=1000*Math.exp(-age*6)
   }
   uniforms.level.value=water
   uniforms.clock.value=now
   uniforms.resolution.value=height*1.16
   uniforms.age.value=age
   if(history)history.project(s,fraction,uniforms.trail.value)
   else{
     const speed=(unit.speed||0)*.5144
     uniforms.trail.value.forEach((v,i)=>v.set(i*speed*Math.sin(model.rotation.y),0,i*speed*Math.cos(model.rotation.y),0))
   }
   plume.visible=true
   return Math.exp(-age*3)
 }
}
const up=new T.Vector3(0,1,0)

// The survey spar samples the same surface as ships. Its 2.8 m base
// averages the chop, and the ballasted tower leans less than the float.
function surveySpar(scene){
 const root=new T.Group(),tower=new T.Group()
 root.add(tower)
 scene.add(root)
 const orange=new T.MeshStandardMaterial({color:0xf85b10,roughness:.53})
 const ivory=new T.MeshStandardMaterial({color:0xfff4d7})
 const iron=new T.MeshStandardMaterial({color:0x292d2d})
 const amber=new T.MeshBasicMaterial({color:0xffaf34})
 function band(parent,material,top,bottom,y0,y1){
   const part=new T.Mesh(new T.CylinderGeometry(top,bottom,y1-y0,20),material)
   part.position.y=(y1+y0)/2
   parent.add(part)
   return part
 }
 band(root,iron,.7,.86,-5,-4)
 band(root,ivory,.39,.39,-4,-2)
 band(root,orange,1.4,.39,-2,-.48)
 band(root,iron,1.44,1.44,-.48,-.23)
 band(tower,orange,1.36,1.4,-.23,.62)
 band(tower,ivory,.63,1.36,.62,1.12)
 for(let j=0;j<4;j++)band(tower,j%2?ivory:orange,.6,.6,1.12+j,2.12+j)
 band(tower,orange,.78,.78,5.12,5.44)
 band(tower,iron,.31,.31,5.44,6.32)
 band(tower,amber,.36,.36,6.32,7.08)
 band(tower,iron,.16,.44,7.08,7.29)
 const rail=new T.Mesh(new T.TorusGeometry(.73,.045,6,24),orange)
 rail.rotation.x=Math.PI/2;rail.position.y=6.13;tower.add(rail)
 for(let i=0;i<6;i++){
   const post=band(tower,orange,.035,.035,5.44,6.13)
   post.position.x=.73*Math.sin(i*Math.PI/3)
   post.position.z=.73*Math.cos(i*Math.PI/3)
 }
 const pixels=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
   const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
   pixels.set([255,255,255,255*Math.max(0,1-r)**3],i*4)
 }
 const glow=new T.DataTexture(pixels,64,64)
 glow.magFilter=T.LinearFilter
 glow.needsUpdate=true
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffab38,
   blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 halo.position.y=6.72
 tower.add(halo)
 return (goal,locate,camera,below,t,storm,heading)=>{
   root.visible=false
   if(!goal||below>52)return
   const p=locate(root.position,goal)
   const distance=p.distanceTo(camera.position)
   if(distance>(below>0?270:1450))return
   root.visible=true
   tower.visible=below<10
   const pose=floatPose(goal.x,-goal.y,-heading,2.8,2.8,t,storm)
   p.y+=pose.heave
   root.rotation.z=pose.roll*.8
   root.rotation.x=pose.pitch*.8
   const pulse=Math.max(0,Math.cos(t*Math.PI))**10
   amber.color.setHex(0xdf6919).lerp(new T.Color(0xfff4b3),pulse)
   halo.material.opacity=pulse*(1-T.MathUtils.smoothstep(distance,750,1450))
   halo.scale.setScalar(5+distance*.032)
 }
}

export function createOcean(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(), exterior=new T.PerspectiveCamera(46,1,.25,6000)
 const opticsCamera=exterior.clone(),mastLenses=new WeakMap()
 const uniforms=Object.fromEntries(['water','speed','storm','t','sink'].map(key=>[key,{value:0}]))
 // One reusable noise field. Bilinear sampling interpolates the four corners
 // in hardware while octave frequencies stay independent.
 const pixels=new Uint8Array(512*512)
 let rng=120
 for(let i=0;i<pixels.length;i++) pixels[i]=(rng=rng*16807%2147483647)&255
 const noise=new T.DataTexture(pixels,512,512,T.RedFormat)
 noise.generateMipmaps=true
 noise.magFilter=T.LinearFilter
 noise.minFilter=T.LinearMipmapLinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.needsUpdate=true
 uniforms.noiseField={value:noise}
 uniforms.waterTint={value:new T.Vector4()}
 uniforms.fastWater={value:false}
 uniforms.adaptiveShelf={value:false}
 uniforms.lensPlane={value:new T.Vector4(0,0,0,0)}
 uniforms.scenicSea={value:false}
 uniforms.regionalSea={value:false}
 uniforms.wetEye={value:false}
 uniforms.aerial={value:1}
 uniforms.extent={value:2002}
 uniforms.viewportH={value:720}
 uniforms.lightAxis={value:new T.Vector2()}
 uniforms.shaftOrigin={value:new T.Vector2()}
 uniforms.front={value:new T.Vector2()}
 uniforms.seaFrame={value:new T.Vector4(0,0,1,0)}
 uniforms.wakeProfile={value:Array.from({length:3},()=>new T.Vector3())}
 uniforms.sternPath={value:Array.from({length:12},()=>new T.Vector3())}
 uniforms.hullCount={value:0}
 uniforms.breakerIndex={value:-1}
 uniforms.hulls={value:Array.from({length:3},()=>new T.Vector4())}
 function environment(geometry,vertexShader,fragmentShader){
   const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader,fragmentShader}))
   mesh.frustumCulled=false
   scene.add(mesh)
   return mesh
 }
 const breaker=bowFoam(scene,uniforms)
 const dome=new T.SphereGeometry(4500,32,24)
 const vertex=`varying vec3 p;void main(){p=position+modelMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
 const underwater=environment(dome,vertex,'#define DEEP_VIEW 1\n'+surface)
 underwater.renderOrder=2
 const backdrop=waterBackdrop(scene,underwater)
 const floor=floorMesh(scene,uniforms,common)
 const kelp=kelpBed(uniforms,common)
 const gravel=shingleBed(uniforms,common)
 const disturb=sediment(scene,uniforms,common)
 const sky=environment(dome,vertex,common+`
 void main(){
  vec3 d=normalize(p-cameraPosition);
  // Beyond the finite scenic grid, continue its haze to the horizon at
  // the ray's intersection with mean sea level. Leave ridge depth intact.
  bool wet=wetEye;
  if(lensPlane.w>0.)wet=dot(lensPlane.xyz,d)<0.;
  bool beyond=scenicSea&&!wet&&d.y<0.&&cameraPosition.y>water;
  // Use the same horizontal solar projection as the surface below.
  gl_FragColor=vec4(wet?deep(d):sky(beyond?vec3(d.x,0.,d.z):d),1.);
  if(beyond)gl_FragColor.rgb=marineHaze(gl_FragColor.rgb,(cameraPosition.y-water)/-d.y);
 }`)
 sky.renderOrder=2
 const full=new T.PlaneGeometry(2,2,300,300)
 const sparse=new T.PlaneGeometry(2,2,100,100)
 const waterMesh=environment(full,common+swell+`
 void main(){
 vec2 v=position.xy;
 vec2 x=(aerial>1.?v*extent:v*(102.+1900.*pow(abs(v),vec2(7.))))+modelMatrix[3].xz;
 // Let the outer row extend beneath the true-distance coast. Retain
 // the dense near-water grid and flatten only the far boundary.
 bool rim=regionalSea&&aerial<=1.&&max(abs(v.x),abs(v.y))>.999;
 if(rim)x+=step(vec2(.999),abs(v))*v*74000.;
 // In formation the vertex spacing can exceed a wavelength. Resolve
 // these waves in fragment shading instead of aliasing the hull waterline.
 p=vec3(x.x,water+(aerial>1.||rim?0.:sea(x).x)+modelMatrix[3].y,x.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,surface)
 waterMesh.renderOrder=1
 const baseBoat=vessel(), sun=new T.DirectionalLight(), ambient=new T.HemisphereLight(0xbcfaff,0x123248,2)
 sun.position.set(-8,10,-5)
 const rim=new T.DirectionalLight(0x9ee8ff)
 rim.position.set(5,3,7)
 scene.add(rim)
 // Animate the same filtered light field for both vessels at their displayed depths.
 function filteredLight(model,level){
  const meshes=model.userData.spinScrew?[...model.children,...model.children[0].children]:model.children
  for(const mesh of meshes){
   mesh.material.onBeforeCompile=shader=>{
     if(model.userData.sailBase)shader.uniforms.sailBase={value:model.userData.sailBase}
     shader.uniforms.abyssClock=uniforms.t
     shader.uniforms.surfaceLevel=level
     shader.uniforms.rippleField=uniforms.noiseField
     shader.uniforms.hullFrame=uniforms.seaFrame
     shader.uniforms.viewDepth=uniforms.water
     shader.vertexShader='varying vec3 localHull;\n#ifdef ABYSS_ATLANTIC\n uniform float surfaceLevel,viewDepth;\n#endif\n'+
       shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         localHull=(modelMatrix*vec4(position,1.)).xyz;
         #ifdef ABYSS_ATLANTIC
           // Include the shaft offset, rotation and the surfaced boat's heave.
           localHull.y+=surfaceLevel-viewDepth;
         #else
           localHull.y=position.y;
         #endif
       `)
     shader.fragmentShader=`
       varying vec3 localHull;
       uniform float abyssClock,surfaceLevel;
       uniform sampler2D rippleField;
       uniform vec4 hullFrame;
       #ifdef ABYSS_SABLE_FINISH
         uniform vec4 sailBase;
       #endif
     `+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float column=surfaceLevel-localHull.y;
       vec2 atHull=hullFrame.xy+mat2(hullFrame.z,hullFrame.w,-hullFrame.w,hullFrame.z)*localHull.xz;
       vec2 uvHull=(atHull+vec2(.51,-.27)*localHull.y)*.00026;
       float phase=abyssClock*.00032;
       float band=texture2D(rippleField,uvHull+vec2(phase,-phase)).r;
       float knot=texture2D(rippleField,uvHull.yx*1.73+vec2(-phase,.15)).r;
       float network=1.-smoothstep(.01,.12,abs(band+.33*knot-.64));
       float light=smoothstep(0.,5.,column)*exp(-max(0.,column)*.018);
       float crown=smoothstep(-.3,3.6,localHull.y);
       diffuseColor.rgb*=1.+light*(.15+.85*crown)*(1.25*band+1.6*network);
     `).replace('#include <normal_fragment_begin>',`
       #ifdef ABYSS_SABLE_FINISH
         float immersed=smoothstep(0.,8.,surfaceLevel-cameraPosition.y)*light*(1.-charred);
         float patina=(mottling-.5)*.64+nearPlates*((coating-.5)*.3+(runoff-.5)*.22);
         roughnessFactor=clamp(roughnessFactor-immersed*(.19+.25*patina),.28,1.);
       #endif
       #include <normal_fragment_begin>
     `).replace('#include <opaque_fragment>',`
       #ifdef ABYSS_SABLE_FINISH
         // Broad reflection of the brighter water overhead, before fog and tone mapping.
         vec3 eyeDir=normalize(vViewPosition);
         vec3 reflected=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
         float grazing=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
         float overhead=smoothstep(.0,.9,reflected.y);
         // Overhead light catches the shoulder in broken patches. Keep
         // the coating variation on the steel as the light pattern travels.
         float sheen=1.+.82*patina-.16*seam;
         float shoulder=smoothstep(.05,.55,yardNormal.y)*(1.-smoothstep(.72,.99,yardNormal.y));
         outgoingLight+=vec3(.056,.166,.237)*immersed*sheen*(.69+.57*network+.32*band)
           *((.18+.32*shoulder)*overhead+grazing*(.16+.68*overhead));

         // Approximate local sky occlusion in model metres. Use distance
         // from the tapered footing, rather than a painted circular spot.
         vec2 foot=abs(yardPos.xz-vec2(0.,sailBase.z))-sailBase.xw;
         float joint=max(max(foot.x,foot.y),.7071*(foot.x+foot.y+1.6));
         float dy=yardPos.y-sailBase.y;
         float base=(1.-smoothstep(.0,1.75,joint))*(1.-smoothstep(.14,1.8,abs(dy)));
         float deck=(1.-smoothstep(.0,.79,abs(abs(yardPos.x)-1.7)))
           *(1.-smoothstep(24.,25.5,abs(yardPos.z+.074*yardLength)))
           *(1.-smoothstep(.24,.7,abs(dy)));
         vec2 radial=abs(yardPos.xy);
         float root=(1.-smoothstep(.16,1.18,min(radial.x,radial.y)))
           *(1.-smoothstep(2.3,3.9,abs(yardPos.z-34.8)))
           *(1.-smoothstep(3.1,5.2,max(radial.x,radial.y)));
         outgoingLight*=1.-(1.-charred)*max(.5*base,max(.37*deck,.45*root));
       #endif
       #include <opaque_fragment>
     `)
   }
 }
 }
 let boat=baseBoat
 const rain=squall(scene,uniforms.lensPlane)
 const forward=new T.Vector3(),wetSun=new T.Color(),wetFog=new T.Color()
 const models=new Map(),fires=new Map(),stock=new Map()
 let coast,coastKey,fish,dolphins,birds
 function periodModel(c,id){
   const key=c.region+':'+id+':'+(vesselFor(c,id)?.model??'')
   if(!models.has(key)){
     const unit=vesselFor(c,id)
     const year=regions[c.region].year,player=id==='Sable'
     const m=unit.model?navalModel(unit):player?historical(unit,year,true,true):patrolContact(unit,year)
     if(id==='Sable'){
       // A capability check can prime the cache before this boat is displayed.
       m.visible=false
       const glass=m.getObjectByName('MastLens')
       if(glass&&typeof m.userData.setMast==='function')mastLenses.set(m,glass)
       m.userData.bottom=new T.Box3().setFromObject(m,true).min.y
       m.userData.incomingContact=incomingContact(m,unit.beam)
     }
     if(m.userData.sailBase)for(const {material} of m.children)
       material.defines={...material.defines,ABYSS_SABLE_FINISH:1}
     if(unit.kind==='sub'){
       m.userData.level=id==='Sable'?uniforms.water:{value:0}
       filteredLight(m,m.userData.level)
     }
     weatherHull(m)
     if(unit.model||m.userData.setHullDetail)skySheen(m)
     if(id==='Sable')m.userData.setGrounding=installGrounding(m,unit)
     scene.add(m)
     models.set(key,m)
   }
   return models.get(key)
 }
 render.hasScope=s=>{
   const c=s?.battle?.c
   return !!(regions[c?.region]&&vesselFor(c,'Sable')&&mastLenses.has(periodModel(c,'Sable')))
 }
 filteredLight(boat,uniforms.water)
 scene.add(boat,sun,ambient)
 scene.fog=new T.FogExp2(0x116276,.004)
 const snow=marineSnow(uniforms)
 scene.add(snow)
 const poses={low:[2.18,.105,105],quarter:[2.18,.205,105],beam:[Math.PI/2,.04,122],bow:[2.82,-.11,95],overhead:[1.57,1.28,145]}
 let sharedOrbit=false,autoElevation=false,lowOrbit=true
 let [a,e,r]=poses.low,az=a,el=e,rad=r,last,drag
 canvas.style.touchAction='none'
 // Touch pointers can get implicit capture even when another pointer owns the orbit.
 canvas.addEventListener('pointerdown',ev=>{
   if(render.scope||drag)return
   canvas.setPointerCapture(ev.pointerId)
   drag=ev
 })
 function endOrbit(ev){
   if(!drag||ev&&drag.pointerId!==ev.pointerId)return
   const id=drag.pointerId
   drag=null
   // A keyboard transition can retire the view before pointerup. Clear the
   // owner first so lostpointercapture cannot finish the same orbit twice.
   if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
   render.onOrbitEnd?.()
 }
 render.cancelOrbit=()=>endOrbit()
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,endOrbit)
 canvas.addEventListener('pointermove',ev=>{
   if(render.scope||drag?.pointerId!==ev.pointerId)return
   render.onOrbit?.()
   if(!drag)return
   releasePin()
   if(autoElevation&&Number.isFinite(baseElevation))el=e=baseElevation
   autoElevation=false
   a-=(ev.clientX-drag.clientX)*.006
   e=T.MathUtils.clamp(e+(ev.clientY-drag.clientY)*.006,-1.3,1.3)
   drag=ev
 })
 canvas.addEventListener('wheel',ev=>{
   ev.preventDefault()
   if(render.scope)return
   render.onOrbit?.(true)
   releasePin()
   r=T.MathUtils.clamp(r*Math.exp(ev.deltaY*.001),64,224)
 },{passive:false})
 let spar
 const foam=departureFoam(scene)
 let chargeCloud
 const trail=wakeTrail(scene,uniforms.front)
 const contacts=new Map()
 // Retain the last projection on cached, paused frames. Test the hull
 // only during the brief overlap of two public weapon events.
 const sight=new T.Raycaster(),hits=[]
 // Keep the displayed frame through paused redraws. Only test triangles
 // on a click, and expose the direction of the ray, never a model ID.
 const scopeShips=new Set()
 let scopeSurface
 render.scopePick=(x,y)=>{
   render.scopeBearing=null
   if(!render.scope||render.scopeWash||!scopeSurface||!scopeShips.size||
      !(Math.abs(x)<=1&&Math.abs(y)<=1))return false
   const picker=new T.Raycaster()
   picker.setFromCamera({x,y},opticsCamera)
   const {ray}=picker
   const plane=uniforms.lensPlane.value
   if(plane.w>0&&ray.direction.dot(plane)<0)return false
   let ship=false
   function test(root){
     root.traverseVisible(mesh=>{
       if(!mesh.isMesh)return
       const hit=picker.intersectObject(mesh,false).find(({face,point})=>{
         const m=Array.isArray(mesh.material)?mesh.material[face.materialIndex]:mesh.material
         return m.visible&&m.opacity>0&&Math.abs(point.clone().project(opticsCamera).z)<=1
       })
       if(hit){
         picker.far=hit.distance
         ship=scopeShips.has(root)
       }
     })
   }
   contacts.forEach(test)
   if(ship&&coast?.visible)test(coast)
   if(!ship)return false
   // The sea mesh is displaced in the shader. Sample its actual wave
   // heights along the sightline, including the hit at the waterline.
   const point=new T.Vector3()
   for(let d=picker.far;d>0;d-=2){
     ray.at(d,point)
     if(point.y<=scopeSurface(point))return false
   }
   const yaw=T.MathUtils.radToDeg(Math.atan2(ray.direction.x,-ray.direction.z))
   render.scopeBearing=Math.round(displayed.heading+yaw+360)%360
   return true
 }
 const eyePoint=new T.Vector3(),look=new T.Vector3()
 const zero=new T.Vector2()
 const insert=new T.Group()
 scene.add(insert)
 const drawTrail=createCurrentTrail(insert)
 const drawRound=chaseRounds(insert,filteredLight)
 const shoulder=new T.Vector3()
 const bubbles=insert.getObjectByProperty('isPoints',true)
 const updateWeaponEffects=weaponEffects(scene)
 let pass
 function incomingRig(){
   const root=new T.Group()
   scene.add(root)
   return {root,draw:chaseRounds(root,filteredLight),wake:weaponEffects(scene)}
 }
 const origin=new T.Vector3(),target=new T.Vector3()
 let transit=0,focusAngle=0,sunkAt=null,previousTime=-1,effects,previousSubject
 const turn=followTurn()
 const compass=compassHold()
 render.holdView=on=>{
   if(on)releasePin()
   const bias=compass.set(on,on&&displayed.heading!=null?{
     heading:displayed.heading,orbit:az,direction:exterior.getWorldDirection(look)
   }:null)
   az+=bias;a+=bias
   cached=''
 }
 let turnYaw=0,keepPhotoYaw=false
 // Keep the pose associated with the last displayed camera, even between ticks.
 const displayed={}
 let anchor
 function releasePin(){
   if(!anchor)return
   anchor=null
   cached=''
   render.onPin?.(false)
 }
 render.releasePin=releasePin
 render.togglePin=()=>{
   if(render.scope)return
   if(anchor)return releasePin()
   if(displayed.heading==null)return
   anchor=pinView(displayed,exterior.position,exterior.getWorldDirection(look),exterior.view.offsetY)
   anchor.startX=displayed.x
   anchor.startY=displayed.y
   cached=''
   render.onPin?.(true)
 }
 let cached='',cut=false,lastMotion,baseElevation,followElevation
 function render(s,t,eco=false,focusId=null,sidebar=0,wall=t,force=false,frozen=false,chartWidth=0,history,fraction=0,motion={azimuth:0,elevation:0,zoom:1},inWake=false,poseFraction=fraction){

   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const scope=render.scope&&render.hasScope(s)?render.scope:null
   const camera=scope?opticsCamera:exterior
   if(scope)endOrbit()
   const cap=force||frozen?Infinity:render.motionWidth??Infinity
   const scale=renderScale(w,window.devicePixelRatio,eco,cap)
   const light=eco||cap<=640
   const width=Math.ceil(w*scale),height=Math.ceil(h*scale)
   // Keep the orbit pivot in the open water beside the orders panel.
   const offset=!scope&&w>720?Math.round((sidebar-chartWidth)/2):0
   if(canvas.width!==width||canvas.height!==height){cached='';renderer.setSize(width,height,false)}
   const zoom=scope?T.MathUtils.clamp(scope.zoom,1,6):1
   if(camera.zoom!==zoom||!camera.view||camera.view.offsetX!==offset||camera.view.fullWidth!==w||camera.view.fullHeight!==h){
     camera.zoom=zoom
     camera.setViewOffset(w,h,offset,0,w,h)
   }
   const dt=Math.max(0,wall-(last??wall))
   const k=1-Math.exp(-10*dt)
   last=wall
   az+=(a-az)*k;el+=(e-el)*k;rad+=(r-rad)*k
   const path=flightPass(s,fraction),watchingFlight=!!(render.flightCamera&&path)
   const depth=s.depth+surfaceLine,b=s.battle,bed=regionalBed(s)
   const region=regions[b?.c.region], year=region?.year
   boat.visible=false
   boat=region?periodModel(b.c,'Sable'):baseBoat
   const travel=b?.mast?.travel/4||0
   syncGrounding(boat,s,history,poseFraction)
   boat.userData.setDamage?.(Math.min(2,b.own.drive+b.own.helm+b.own.trim),s.single?history?.scars:null)
   const publicTrack=c=>s.contacts?.includes(c)&&c.confidence>=.85 &&
     (Math.hypot(c.x-s.x,c.y-s.y)<=2400||(b&&(b.assigned||c.id==='C04')))
   const traffic=b?.convoy?.members
   const focus=focusId&&(traffic?.find(v=>v.id===focusId)??s.contacts?.find(c=>c.id===focusId&&publicTrack(c)))
   if(!b?.sunk||s.time<previousTime)sunkAt=null
   else sunkAt??=t
   previousTime=s.time
   const sinking=sunkAt===null?0:t-sunkAt
   const drop=Math.min(420,sinking*sinking*.34)
   const descent=c=>c.loss===2&&c.kind!=='site'?sinkingDepth(s.time-c.hit,fraction):c.id==='C04'?drop:0
   const locate=(v,c)=>v.set(c.x-s.x,depth-(c.depth||0)-descent(c),s.y-c.y)
     .applyAxisAngle(up,s.heading*Math.PI/180)
   const singleLock=render.closeFrame?.id===focusId&&traffic?.includes(focus)&&!inWake?render.closeFrame:null
   const group=singleLock??(render.formation&&traffic?.includes(focus)&&!inWake?
     render.fixedFrame??formationFrame(traffic,w-sidebar-chartWidth,h,camera.fov):null)
   if(focus)locate(target,group||focus)
   // In open water a change of subject can span tens of kilometres.
   // Cut between local camera pivots without resetting the player's orbit.
   const bluewater=!!b?.bluewater
   if(bluewater&&previousSubject!==focus?.id)cut=true
   previousSubject=focus?.id
   // Translate all environment geometry along with the local camera.
   const blend=dt?1-Math.exp(-6*dt):1
   const step=dt?dt*1.65:1
   transit=T.MathUtils.clamp(transit+(focus?step:-step),0,1)
   if(cut)transit=focus?1:0
   origin.copy(target).multiplyScalar(transit*transit*(3-2*transit))
   boat.visible=!bluewater||Math.hypot(origin.x,origin.z)<=1900
   const angle=focus?(s.heading-focus.heading)*Math.PI/180:0
   if(cut){focusAngle=angle;cut=false}
   focusAngle+=Math.atan2(Math.sin(angle-focusAngle),Math.cos(angle-focusAngle))*blend
   turnYaw=bluewater&&s.turnRate!==undefined&&!focus&&!sharedOrbit&&!inWake&&!group&&render.followBoat
     ?turn.offset(s.time,poseFraction):0
   if(keepPhotoYaw){
     // A kept photo already includes its entire displayed azimuth.
     az-=turnYaw;a-=turnYaw
     keepPhotoYaw=false
   }
   // Once an orbit settles a paused view needs no more GPU work.
   const settled=Math.abs(az-a)+Math.abs(el-e)+Math.abs(rad-r)<.0001 &&
     transit===(focus?1:0)&&Math.abs(Math.sin((angle-focusAngle)/2))<.00001
   if(frozen&&settled){
     az=a;el=e;rad=r;focusAngle=angle
     // A contact can disappear while the simulation clock is paused.
     const publicIds=s.contacts?.filter(publicTrack).map(c=>c.id).join(',')
     const key=[year,travel,scope?.yaw,scope?.stabilize,zoom,depth,s.x,s.y,s.heading,s.storm,watchingFlight,b?.flight?.phase,eco,bed?.id,publicIds,singleLock?.id,group?.x,group?.y,group?.radius,light,fraction,poseFraction,turnYaw,render.followBoat,render.bridgeInset,autoElevation,lowOrbit,bluewater,inWake,b?.wake?.run?.start,t,w,h,width,height,offset,sidebar,chartWidth,focusId,a,e,r,s.time,b?.departure,motion.azimuth,motion.elevation,motion.zoom].join('|')
     if(!force&&cached===key)return
     cached=key
   }else cached=''
   const convoy=bluewater&&!sharedOrbit&&!group&&!inWake&&focus&&traffic?.includes(focus)
     ?convoyHull(focus.kind):null
   const unit=convoy??vesselFor(b?.c,focus?.id??'Sable')
   // Bring the opening camera closer to Sable without resizing the hull.
   // Match scale still uses one shared orbit for every subject.
   displayed.surfacedTransit=!!(unit?.model&&unit.kind==='sub'&&focus?.depth===0)
   const ownLow=lowOrbit&&!focus&&bluewater&&!sharedOrbit
   const distance=ownLow?submergedOrbit(rad,depth):seaOrbit(rad,convoy)
   const orbit=bluewater&&!sharedOrbit?Math.max(distance,(unit?.length??105)*.5+12):
     focus&&unit?.model&&!sharedOrbit?transitOrbit(unit.length,rad):
     orbitDistance(unit?.length??105,focus?.kind==='site',sharedOrbit,rad,b?.offshore&&!!focus)
   const elevation=autoElevation&&depth-origin.y>8?-.055:el
   baseElevation=elevation
   lastMotion=motion
   const viewRadius=orbit*motion.zoom*Math.max(1,1.62*h/Math.max(1,w-sidebar-chartWidth))
   const liftCamera=(focus?.kind==='site'?8:3)+.46*Math.cos(t*.36)
   const pitch=ownLow&&render.followBoat&&!transit?
     followPitch(elevation,viewRadius,depth-origin.y-liftCamera):elevation
   followElevation=pitch!==elevation?pitch:undefined
   const inclination=Math.PI/2-pitch-motion.elevation
   const normalYaw=turnYaw+.025*Math.sin(t*.24)
   const yaw=savedOrbit?normalYaw:compass.update(s.heading,normalYaw,az,viewRadius*Math.sin(inclination))
   camera.position.setFromSphericalCoords(viewRadius,inclination,az+yaw+focusAngle+motion.azimuth)
   camera.position.add(origin)
   camera.position.y+=liftCamera
   const clearance=region&&(bed||b.current)?waterColumn(s).clearance:Infinity
   const lift=region?submergedLift(s.depth,boat.userData.bottom,clearance):0
   // The same animated artwork is visible in free orbit and the event camera.
   const run=b?.wake?.run
   const track=weaponTrack(s,fraction)
   drawRound(track)
   const chase=inWake&&track?.visible?track:null
   bubbles.visible=!(track?.type==='vls'&&track.depth<0)
   if(track?.visible){
     locate(insert.position,track)
     insert.rotation.set(T.MathUtils.degToRad(track.pitch),T.MathUtils.degToRad(s.heading-track.heading),0,'YXZ')
     drawTrail(track.impact?null:track.progress,track.elapsed,run?.card,false)
     if(chase){
       const contact=s.contacts.find(c=>c.id===track.targetId)
       const length=vesselFor(b.c,contact.id)?.length??120
       chaseWeapon(camera.position,origin,insert,track,contact,length,(w-sidebar-chartWidth)/h)
       boat.visible=Math.hypot(origin.x,origin.z)<=1900
     }
   }else if(run&&!track){
     insert.rotation.set(0,0,0)
     const seconds=s.time-run.start+fraction
     const frame=departureFilm(seconds,(vesselFor(b.c,'Sable')?.length??85)/2,s.depth,lift)
     insert.position.set(0,frame.y,frame.z)
     drawTrail(seconds/(3*run.span),seconds,run.card)
     if(inWake){
       boat.visible=true
       origin.set(0,frame.lookY,frame.lookZ)
       camera.position.set(frame.x,frame.y+frame.up,frame.z+frame.back)
     }
   }else drawTrail(null,0)
   updateWeaponEffects(track,insert.position,depth,height,insert.rotation)
   if(watchingFlight){
     locate(origin,path)
     // Keep the rotor disc above the horizon and the wash below the fuselage.
     origin.y-=2.5
     const range=T.MathUtils.clamp(rad*.34,25,65)*Math.max(1,1.5*h/Math.max(1,w-sidebar-chartWidth))
     const pitch=T.MathUtils.clamp(el-.075,-.15,1.35)
     camera.position.setFromSphericalCoords(range,Math.PI/2-pitch,az+s.heading*Math.PI/180-path.heading).add(origin)
     camera.position.y=Math.max(depth+5,camera.position.y)
   }
   underwater.position.copy(origin)
   // A formation spans kilometres. Increase the water coverage and far
   // plane for this downward view only, keeping all hulls at world scale.
   const aerial=group?Math.max(2,group.radius/480):1
   uniforms.scenicSea.value=!!region&&!bed&&!group&&!bluewater
   uniforms.regionalSea.value=!!bed
   uniforms.aerial.value=aerial
   if(group)uniforms.extent.value=formationExtent(group.radius,w,h,offset,camera.fov)
   const far=bed?Math.max(90000,6000*aerial):6000*aerial
   if(camera.far!==far){
     camera.far=far
     camera.updateProjectionMatrix()
   }
   if(group){
     camera.position.setFromSphericalCoords(group.radius,Math.PI/2-formationPitch,
       Math.PI/2+s.heading*Math.PI/180).add(origin)
   }
   // Avoid losing the boat indefinitely under time compression.
   if(!scope&&anchor&&(!render.followBoat||focus||Math.hypot(s.x-anchor.startX,s.y-anchor.startY)>500))releasePin()
   const held=!scope&&!chase&&anchor&&pinnedView(anchor,s)
   if(held)camera.position.copy(held.eye)
   const heading=(s.heading??0)*Math.PI/180
   uniforms.seaFrame.value.set(s.x??0,-(s.y??0),Math.cos(heading),Math.sin(heading))
   uniforms.water.value=depth
   uniforms.storm.value=s.storm??0
   const seaTime=s.time-1+poseFraction
   const front=frontNorth(b?.convoy,seaTime)
   uniforms.front.value.set(front??0,front===undefined?0:1)
   const localStorm=y=>uniforms.storm.value+extraSea*roughWater(b?.convoy,seaTime,y)
   uniforms.fastWater.value=light
   uniforms.adaptiveShelf.value=light&&!eco
   uniforms.speed.value=s.speed
   uniforms.t.value=t
   const own=vesselFor(b?.c,'Sable')
   const float=floatPose(s.x??0,-(s.y??0),-heading,own?.length??105,own?.beam??10,t,localStorm(s.y),s.depth)
   const buoyancy=waveFreedom(clearance)
   boat.rotation.z=float.roll*buoyancy
   boat.rotation.x=float.pitch*buoyancy
   boat.position.y=lift+float.heave*buoyancy
   boat.userData.setMast?.(travel)
   if(scope){
     // Three cameras look down local −Z. A clockwise bearing turns toward +X.
     const glass=mastLenses.get(boat)
     glass.getWorldPosition(camera.position)
     if(scope.stabilize)camera.quaternion.identity()
     else glass.getWorldQuaternion(camera.quaternion)
     camera.rotateY(-T.MathUtils.degToRad(scope.yaw))
     origin.set(0,0,0)
   }
   sky.position.copy(origin)
   waterMesh.position.set(origin.x,0,origin.z)
   // Only the camera changes medium. Keep the chart and hull datum fixed.
   waterMesh.geometry=light?sparse:full
   const surface=depth+(group?0:eyeWave(camera.position,origin,uniforms.seaFrame.value,
     t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed))
   // Floor clearance raises a free orbit near terrain. The mast is rigid.
   const eyeHeight=camera.position.y
   let patch=floor(s,camera.position,heading,depth,bed,surface)
   if(scope)camera.position.y=eyeHeight
   let submerged=camera.position.y<surface
   render.scopeWash=!!scope&&submerged
   scopeShips.clear()
   scopeSurface=scope&&!submerged?point=>depth+eyeWave(point,origin,uniforms.seaFrame.value,
     t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed):null
   const below=depth-camera.position.y
   underwater.visible=below>10 && depth-origin.y>14.3
   sky.visible=waterMesh.visible=!underwater.visible
   if(group)sky.visible=false
   const contact=boat.userData.incomingContact
   if(contact){
     shoulder.copy(contact).applyEuler(boat.rotation).add(boat.position)
     shoulder.y-=surfaceLine
   }
   const flyby=incomingPass(s,fraction,contact?shoulder:undefined)
   if(flyby)pass??=incomingRig()
   if(pass){
     pass.root.visible=!!flyby&&!flyby.wakeOnly
     if(flyby){
       locate(pass.root.position,flyby)
       pass.root.rotation.set(T.MathUtils.degToRad(flyby.pitch),T.MathUtils.degToRad(s.heading-flyby.heading),0,'YXZ')
     }
     pass.draw(pass.root.visible?flyby:null)
     pass.wake(flyby,pass.root.position,depth,height,pass.root.rotation)
   }
   contacts.forEach(m=>m.visible=false)
   for(const update of fires.values())update(null,null,t,height,depth,s.time)
   uniforms.hullCount.value=0
   uniforms.breakerIndex.value=-1
   breaker.begin()
   const visible=exteriorSubjects(s.contacts,underwater.visible?null:traffic,group)
   for(const c of visible){
     const civilian=c.kind==='liner'||c.kind==='tug'
     if(!civilian&&!publicTrack(c))continue
     const kind=civilian?'ship':c.kind
     if(underwater.visible&&kind!=='sub'&&descent(c)<8)continue
     // A perspective far plane measures axial depth, so at wide angles
     // ships beyond the finite water grid could appear above its edge.
     const pivot=chase||group||focus||s
     if(bluewater&&(chase||focus!==c)&&!(group&&civilian)&&Math.hypot(c.x-pivot.x,c.y-pivot.y)>1900)continue
     const detailed=civilian&&showCrossing(year,c.id,focus===c&&!group&&!inWake,eco)
     const naval=vesselFor(b?.c,c.id)?.model
     let m=contacts.get(c.id)
     if(!m||m.userData.year!==year||m.userData.crossing!==detailed||m.userData.naval!==naval){
       const silhouette=c.id==='C02'?'ferry':c.id==='C03'?'tug':'cargo'
       const key=(year??0)+':'+c.id+':'+(naval??'')+(detailed?':detail':'')
       if(!stock.has(key)){
         const model=detailed?crossingModel(c.id):civilian?groupModel(c.id==='G2'?'bergen':c.kind):c.id==='C07'?outpost(year):region?periodModel(b.c,c.id):c.id==='C06'?escort():vessel(kind==='ship'?silhouette:c.id==='C04'?'gannet':false)
         stock.set(key,model)
       }
       m=stock.get(key)
       m.userData.year=year
       m.userData.crossing=detailed
       m.userData.naval=naval
       if(kind==='sub'&&!region&&!m.userData.level){
         m.userData.level={value:0}
         filteredLight(m,m.userData.level)
       }
       contacts.set(c.id,m)
       scene.add(m)
     }
     m.visible=true
     if(scopeSurface&&kind==='ship')scopeShips.add(m)
     m.userData.setDamage?.(c.loss??0)
     if(m.userData.level)m.userData.level.value=c.depth||0
     locate(m.position,c)
     if(kind==='site'){
       m.userData.update(t,c.loss===2)
       continue
     }
     if(c.id==='C04'&&kind==='sub'){
       m.rotation.z=.85*(1-Math.exp(-sinking*.18))
       m.rotation.x=-.47*(1-Math.exp(-sinking*.13))
       m.userData.level.value+=descent(c)
     }
     m.rotation.order='YXZ'
     m.rotation.y=(s.heading-c.heading)*Math.PI/180
     m.userData.animateDeck?.(s.time+fraction,c.speed,localStorm(c.y),
       !eco&&m.position.distanceTo(camera.position)<900,c.loss)
     if(m.userData.setHullDetail){
       const distance=Math.max(1,camera.position.distanceTo(m.position))
       const ppm=.5*height*camera.projectionMatrix.elements[5]/distance
       m.userData.setHullDetail(eco?0:ppm)
       m.userData.spinScrew(s.time+fraction,c.speed??0,c.loss??0,ppm)
     }
     if(naval)m.userData.detail(!eco&&m.position.distanceTo(camera.position)<650)
     // The surfaced Canadian transit also displaces water. Keep the
     // diving contact on its existing depth and sinking animation.
     const surfaced=m.userData.surfaceDraft>0&&!c.depth
     if(kind==='ship'||surfaced||naval&&kind==='sub'&&!c.depth){
       const index=uniforms.hullCount.value
       const unit=vesselFor(b?.c,c.id)
       const length=unit?.length??(civilian?(c.kind==='liner'?148:42):c.id==='C03'?37:c.id==='C02'?126:110)
       const beam=unit?.beam??(civilian?(c.kind==='liner'?22:11):length<40?11:length*.165)
       // The focused spray is independent of the three waterline slots.
       // Thin the painted rim only if this vessel actually has one.
       const breaking=(detailed||focus===c&&kind==='ship'&&!eco&&focusedBreaker(unit,year))&&!submerged&&!light&&!c.loss&&c.speed>0
       if(breaking)breaker.show(m,length,beam,c.speed)
       if(index<3&&((group&&civilian)||m.position.distanceTo(origin)<800)&&descent(c)<5){
         if(breaking)uniforms.breakerIndex.value=index
         uniforms.hulls.value[index].set(m.position.x,m.position.z,m.rotation.y,length/2)
         uniforms.wakeProfile.value[index].set(beam/2,Math.min(1,(c.speed??0)/12),civilian?1:surfaced?-1:0)
         if(civilian)writeSternPath(c,length,poseFraction,uniforms.sternPath.value,index*4)
         uniforms.hullCount.value++
       }
       const pose=floatPose(c.x,-c.y,-c.heading*Math.PI/180,length,beam,t,localStorm(c.y))
       m.rotation.z=pose.roll
       m.rotation.x=pose.pitch
       m.position.y+=pose.heave-(surfaced?m.userData.surfaceDraft:0)
     }
     if(c.loss){
       if(kind==='ship'){
         if(!fires.has(c.id))fires.set(c.id,shipEffects(scene))
         fires.get(c.id)(m,{...c,length:vesselFor(b?.c,c.id)?.length},t,height,depth,s.time)
       }
       m.rotation.z+=c.loss===2 ? .3+descent(c)*.01 : .13
       m.rotation.x-=Math.min(.55,descent(c)*.025)
     }
   }
   foam(b?.weapon?.type==='vls'?null:b,s.time+fraction,-(own?.length??85)/2,boat.position.y)
   const response=b?.response
   const charge=response?.burst??response?.splash
   const age=s.time+fraction-charge?.time
   if(charge&&age>=0&&age<7)chargeCloud??=damagePlume(scene,true)
   chargeCloud?.(charge,age,locate,depth,height)
   let shake=0
   if(b||effects){
     effects??=[damagePlume(scene),damagePlume(scene)]
     const foe=s.contacts?.find(c=>c.id==='C04'&&publicTrack(c))
     const ownFlash=effects[0](boat,b&&s,s,b?.strain?(b.impactAt??-100):b?.lastOwn,depth,t,height,b?.own,history,fraction)
     const foeFlash=effects[1](contacts.get('C04'),b&&foe,s,b?.assigned?foe?.hit:b?.lastFoe,depth,t,height,b?.foe)
     shake=chase||watchingFlight?0:(focus?.id==='C04'?foeFlash:focus?0:ownFlash)*2
   }
   displayed.x=s.x;displayed.y=s.y;displayed.depth=s.depth;displayed.heading=s.heading
   if(held){
     camera.lookAt(look.copy(held.direction).add(camera.position))
   }else if(!scope){
     camera.position.y+=shake*Math.sin(t*79)
     // A vertical jolt can carry the eye through the local surface.
     if(submerged!==(camera.position.y<surface)){
       patch=floor(s,camera.position,heading,depth,bed,surface)
       submerged=camera.position.y<surface
     }
     camera.lookAt(origin.x-6*Math.sin(focusAngle)+shake*Math.cos(t*53),
       origin.y+(focus?.kind==='site'?9:3)+shake*Math.sin(t*61),origin.z-6*Math.cos(focusAngle))
     if(inWake||group||watchingFlight)camera.lookAt(origin)
   }
   const visibleFlight=!submerged&&!group&&path
   if(visibleFlight)kite??=kiteScene(scene)
   kite?.draw(visibleFlight,locate,camera,heading,!light,(x,z)=>
     eyeWave({x,z},origin,uniforms.seaFrame.value,t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed))
   if(b?.plan)spar??=surveySpar(scene)
   spar?.(b?.plan?s.goal:null,locate,camera,surface-camera.position.y,t,localStorm(s.goal?.y),heading)
   // Where the near plane crosses the water, let the displaced triangles
   // clip against it. A ray starts in water if its near point is below
   // the local surface. Share this boundary with sky, land and rain.
   const gap=Math.abs(camera.position.y-surface)
   const lens=gap<.2&&!group&&!underwater.visible
   const plane=uniforms.lensPlane.value
   const near=lens?.08:gap<.45?Math.min(.0125,Math.max(.001,gap*.36)):.25
   if(lens){
     const eye=camera.position
     camera.getWorldDirection(forward)
     const level=(x,z)=>depth+eyeWave({x:eye.x+near*(forward.x+x),z:eye.z+near*(forward.z+z)},
       origin,uniforms.seaFrame.value,t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed)
     const height=level(0,0)
     const nx=(height-level(1,0))/near,nz=(height-level(0,1))/near
     const offset=(eye.y-height)/near-nx*forward.x-nz*forward.z
     plane.set(nx+offset*forward.x,1+offset*forward.y,nz+offset*forward.z,near)
     if(!patch&&!submerged)patch=floor(s,eye.clone(),heading,depth,bed,surface+.2)
   }else plane.set(0,0,0,0)
   waterMesh.position.y=lens?0:(submerged?1:-1)*Math.max(0,.003-gap)
   if(camera.near!==near){
     camera.near=near
     camera.updateProjectionMatrix()
   }
   uniforms.wetEye.value=submerged
   const optics=oceanLight(below,depth-origin.y,s.storm??0)
   const sink=submerged?optics.scatter:1
   uniforms.sink.value=sink
   if(coast)coast.visible=false
   sky.renderOrder=2
   // A crossing can expose the coast through the dry part of the lens.
   if(region&&(!submerged||lens)&&(!group||bed)){
     // Free sailing changes geography without changing the period fleet.
     const area=bed?b.relief164:b.c.region
     const key=area+':'+b.index+':'+(bed?.id??'scenic')
     if(coastKey!==key){
       if(coast){
         scene.remove(coast)
         coast.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
       }
       coast=coastRange(area,b.index??0,bed,true,uniforms.lensPlane)
       // The compressed relief is scenery. Preserve depth within the ridge
       // mesh, then let the real-scale sea and vessels cover it at any range.
       const ridge=coast.children[0]
       ridge.renderOrder=-1
       if(!bed)ridge.onAfterRender=renderer=>renderer.clearDepth()
       scene.add(coast)
       coastKey=key
     }
     sky.renderOrder=-2
     coast.visible=true
     coast.rotation.y=s.heading*Math.PI/180
     if(bed){
       // Place signed chart geometry in the same metric frame as the
       // hulls and water. The sky dome must not occlude distant land.
       coast.position.set(-s.x,depth,s.y).applyAxisAngle(up,coast.rotation.y)
     }else{
       // Match the coast's 52 units per chart kilometre in camera space.
       // Orbiting or changing subjects must not move the eye through a ridge.
       coast.position.set(-s.x*.052,depth,s.y*.052).applyAxisAngle(up,coast.rotation.y)
       coast.position.x+=.948*camera.position.x
       coast.position.z+=.948*camera.position.z
       // The scenic mesh stores horizontal kilometres as 52 units, heights
       // as metres. Match its vertical projection about the eye in bluewater,
       // retaining the original exaggerated relief for coastal scenarios.
       coast.scale.y=bluewater?.052:1
       if(bluewater)coast.position.y=camera.position.y+.052*(depth-camera.position.y)
     }
   }
   snow.visible=submerged||lens
   uniforms.viewportH.value=height
   // Chart north is -Z. Project the origin into the same light-space
   // basis as the rotated camera offset in deep().
   uniforms.shaftOrigin.value.set(.6*(s.x??0)-.8*(s.y??0),-.83*(.8*(s.x??0)+.6*(s.y??0)))
   uniforms.lightAxis.value.set(-.8,.6).rotateAround(zero,-heading)
   // A rigid hull may span both halves of the image. Ease its lighting
   // and fog through the crossing without moving the subject or the eye.
   const wet=lens?T.MathUtils.smoothstep(surface-camera.position.y,-near,near):Number(submerged)
   const mix=T.MathUtils.lerp
   const axis=uniforms.lightAxis.value
   sun.position.set(mix(-8,8*axis.x,wet),mix(10,12,wet),mix(-5,8*axis.y,wet))
   wetSun.setHex(0x8ce8ff)
   wetSun.r*=1-.7*optics.filtered
   sun.color.setHex(0xffdfb3).lerp(wetSun,wet)
   sun.intensity=mix(3,4*optics.direct,wet)
   rim.intensity=mix(1.05,1.25*optics.diffuse,wet)
   uniforms.waterTint.value.set(optics.red,optics.green,optics.blue,optics.shafts)
   ambient.groundColor.setHex(0x123248)
   ambient.color.setHex(0xbcfaff)
   ambient.groundColor.b+=wet*optics.filtered*.08
   ambient.color.r*=1-.65*wet*optics.filtered
   ambient.color.g*=1-.22*wet*optics.filtered
   ambient.intensity=mix(2.5,2.5*optics.diffuse,wet)
   scene.fog.color.setHex(0xc1c8cd)
   if(bluewater){
     const haze=1-.47*uniforms.storm.value
     scene.fog.color.setRGB(.98*haze,.78*haze,.65*haze,T.SRGBColorSpace)
   }
   wetFog.setHex(0x0b5869)
   wetFog.r*=optics.red
   wetFog.g*=optics.green
   wetFog.b*=optics.blue
   scene.fog.color.lerp(wetFog,wet)
   const wetHaze=bluewater&&!inWake?optics.haze:Math.max(.0036,optics.haze)
   scene.fog.density=group?.00092/aerial:mix(bluewater?.00115:.00072,wetHaze,wet)
   const inset=!scope&&ownLow&&!transit&&render.followBoat?render.bridgeInset:0
   if(inset)camera.updateMatrixWorld()
   const rise=held?.rise??bridgeRise(camera,h,inset,own?.length??105,own?.beam??10,boat.position.y)
   if(camera.view.offsetY!==rise)camera.setViewOffset(w,h,offset,rise,w,h)
   render.viewAngle=inWake||group?null:viewAngle(camera.getWorldDirection(look),s.heading)
   if(coast?.visible||traffic)camera.updateMatrixWorld()
   if(group&&!singleLock)render.seaRuler?.(seaRuler(camera,depth,w,h,chartWidth,sidebar))
   if(coast?.visible&&!coast.children[0].userData.inView(camera)){
     coast.visible=false
     sky.renderOrder=2
   }
   sky.material.depthWrite=!(bed&&coast?.visible)
   if(traffic){
     for(const ship of traffic){
       const model=contacts.get(ship.id)
       if(group&&!singleLock&&model?.visible){
         eyePoint.copy(model.position).project(camera)
         render.formation(ship,(1+eyePoint.x)*w/2,(1-eyePoint.y)*h/2,chartWidth,w-sidebar,h)
       }
       if(!model?.visible||!model.userData.setRiggingDetail)continue
       const distance=-eyePoint.copy(model.position).applyMatrix4(camera.matrixWorldInverse).z
       const ppm=(light||model.userData.crossing)&&distance>0?.5*height*camera.projectionMatrix.elements[5]/distance:Infinity
       model.userData.setRiggingDetail(ppm)
     }
   }
   kelp(patch,bed,camera,s.time+fraction,eco,light)
   gravel(patch,bed,camera,light)
   disturb(s,submerged&&boat.visible&&!inWake?history?.silt:null,bed,camera.position,depth,fraction,light)
   rain(camera,t,s.storm,submerged&&!lens,light)
   trail.underwater(s,seaTime,submerged&&boat.visible&&!inWake&&camera.position.lengthSq()<400*400,height,region?wakeLift(s,boat.userData.bottom,clearance):undefined)
   trail.draw(s,t,light,!submerged)
   const away=focus||group||inWake||transit>0
   if(bluewater&&!submerged&&!eco&&!away&&atlanticChart(b)){
     birds??=gannets(scene,sun.position,uniforms)
     birds(s.x,s.y,heading,depth,camera,s.time+fraction,height,uniforms.storm.value,bed)
   }else birds?.hide()
   const wildlife=showAtlanticLife(b,submerged,eco,away)
   if(wildlife){
     const swim=s.time+fraction
     fish??=shoal(scene,sun.position)
     fish(s.x,s.y,heading,depth,camera,swim,bed,s.hazards,sink,boat.position.y)
     dolphins??=pod(scene,sun.position)
     dolphins(s.x,s.y,heading,depth,camera,swim,bed,s.hazards,sink,boat.position.y)
   }else{
     fish?.hide()
     dolphins?.hide()
   }
   backdrop(renderer,camera,width,height,!force&&!frozen&&!render.nativeWater&&!eco)
   // The painted glass is fixed facing forward. Keep its casing out of
   // the image as the optical axis turns through the back of the mast.
   if(scope)boat.visible=false
   renderer.render(scene,camera)
   // Only identify the public submarine in the final close pass. Use
   // the drawn hull (including its descent), never the weapon's aim point.
   render.chaseHull=null
   if(chase&&chase.age>=-3&&submerged&&s.contacts.some(c=>c.id===chase.targetId&&c.kind==='sub')){
     const hull=contacts.get(chase.targetId)
     if(hull?.visible&&camera.position.distanceToSquared(hull.position)<300*300){
       const point=eyePoint.copy(hull.position).project(camera)
       const x=(1+point.x)*w/2,y=(1-point.y)*h/2
       if(Math.abs(point.z)<=1&&x>chartWidth+140&&x<w-sidebar-140&&y>275&&y<h-180)
         render.chaseHull={x,y}
     }
   }
   render.incomingMark=null
   if(flyby&&!flyby.wakeOnly&&track?.type==='torpedo'&&!track.impact&&
      render.followBoat&&!focus&&submerged&&boat.visible){
     const point=eyePoint.copy(pass.root.position).project(camera)
     const x=(1+point.x)*w/2,y=(1-point.y)*h/2
     if(Math.abs(point.z)<=1&&x>chartWidth+12&&x<w-sidebar-12&&y>190&&y<h-206){
       sight.setFromCamera(point,camera)
       sight.far=camera.position.distanceTo(pass.root.position)
       hits.length=0
       sight.intersectObject(boat,true,hits)
       // The missed round remains visible below Sable while our own
       // torpedo is still running. Keep its identity through the pass.
       const missed=b.incoming.phase==='miss'
       const room=missed?210:155
       if(!hits.length)render.incomingMark={x,y,missed,left:x>chartWidth+room&&(x<w/2||x>w-sidebar-room)}
     }
   }
 }
 // Keep the displayed pose when the director hands off to free orbit.
 // Bake the multiplier into the radius before either orbit scale is applied.
 render.adoptMotion=()=>{
   if(!lastMotion)return
   const {azimuth,elevation,zoom}=lastMotion
   lastMotion=null
   if(!azimuth&&!elevation&&zoom===1)return
   if(autoElevation){el=e=baseElevation;autoElevation=false}
   az+=azimuth;a+=azimuth
   el+=elevation;e+=elevation
   rad*=zoom;r*=zoom
   cached=''
 }
 // A photo can use a different subject, camera angle and zoom. On return
 // restore the game orbit before the side panels resize the viewport.
 // Inspection and photo mode can nest. Each caller owns its own snapshot.
 render.bookmarkOrbit=()=>{
   const saved={a,e,r,az,el,rad,autoElevation,lowOrbit,sharedOrbit}
   return ()=>{
     ;({a,e,r,az,el,rad,autoElevation,lowOrbit,sharedOrbit}=saved)
     lastMotion=null
     endOrbit()
     cut=true
     cached=''
   }
 }
 let savedOrbit
 render.photo=(on,keep)=>{
   endOrbit()
   if(on){
     // Photography borrows the orbit without advancing the compass or
     // replacing the fixed camera's original position and travel limit.
     savedOrbit={a,e,r,az,el,rad,autoElevation,lowOrbit,anchor}
     anchor=null
     // Start free orbit at the displayed angle. Presets remain exact.
     const yaw=render.flightCamera?0:turnYaw+compass.adjustment
     az+=yaw;a+=yaw
     if(!render.flightCamera&&followElevation!==undefined)el=e=followElevation
   }else if(keep){
     if(savedOrbit?.anchor)render.onPin?.(false)
     savedOrbit=null
     compass.reset()
     keepPhotoYaw=true
   }else if(savedOrbit){
     ;({a,e,r,az,el,rad,autoElevation,lowOrbit,anchor}=savedOrbit)
     savedOrbit=null
     lastMotion=null
     cut=true
     cached=''
   }
 }
 const submergedPhotos={bow:[2.66,-.16,76],quarter:[2.34,.145,80],beam:[Math.PI/2,.04,85]}
 render.preset=(pose,submerged=false)=>{
   if(!Object.hasOwn(poses,pose))return
   lowOrbit=pose==='low'
   lastMotion=null
   autoElevation=false
   ;[a,e,r]=(submerged&&!sharedOrbit&&submergedPhotos[pose])||poses[pose]
   // Keep the upper casing above foreground wave crests at broadside.
   if(pose==='beam'&&displayed.surfacedTransit&&!sharedOrbit)e=.123
   az=a;el=e;rad=r
   cached=''
 }
 render.cut=()=>{releasePin();cut=true}
 render.common=enabled=>{
   sharedOrbit=enabled
   render.preset(enabled?'beam':'low')
   if(enabled){autoElevation=true;rad=r=105;az=a=-Math.PI/2;el=e=.21}
 }
 render.sample=s=>{trail.sample(s);turn.sample(s)}
 let kite
 render.reset=()=>{
   scopeSurface=null
   render.scopeBearing=null
   render.scope=null
   render.scopeWash=false
   kite?.dispose();kite=null
   endOrbit()
   releasePin()
   displayed.heading=null
   savedOrbit=null
   followElevation=undefined
   sharedOrbit=false
   turn.reset()
   compass.reset()
   turnYaw=0;keepPhotoYaw=false
   trail.reset()
   breaker.begin()
   cut=false
   render.preset('low')
   transit=0;focusAngle=0;last=undefined;sunkAt=null;previousTime=-1;previousSubject=undefined
   target.set(0,0,0)
   foam(null,0,0)
   chargeCloud?.(null)
   effects?.forEach(effect=>effect(null,null))
 }
 return render
}
