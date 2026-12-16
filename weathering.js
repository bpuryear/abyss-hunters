import {plumeOffsets} from './breach.js'
export const yardNoise=`
#ifndef ABYSS_YARD_NOISE
#define ABYSS_YARD_NOISE
float yardHash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float yardNoise(vec2 p){
  vec2 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(yardHash(a),yardHash(a+vec2(1.,0.)),f.x),
             mix(yardHash(a+vec2(0.,1.)),yardHash(a+1.),f.x),f.y);
}
#endif
`
// Plate layout and weathering use model metres, independent of camera and time.
// Flat decks and end faces have their own projection so seams do not smear.
export const yardHeader=`
varying vec3 yardPos;
varying vec3 yardNormal;
uniform float yardLoss;
uniform vec3 yardScars;
uniform float yardLength;
#ifdef DECK_FINISH
uniform float yardDeck;
#endif

${yardNoise}
float yardLine(float x,float w,float aa){
  return 1.-smoothstep(max(0.,w-aa),w+aa,x);
}
`
const paint=`
  vec3 yn=abs(yardNormal);
  float upright=1.-smoothstep(.52,.86,yn.y);
  vec2 metal=yn.y>max(yn.x,yn.z)?yardPos.zx:
             (yn.x>yn.z?yardPos.zy:yardPos.xy);
  float pixel=max(.001,max(length(dFdx(metal)),length(dFdy(metal))));
  float nearPlates=1.-smoothstep(.09,.72,pixel);
  float nearSpecks=1.-smoothstep(.012,.09,pixel);
  #ifdef ABYSS_SABLE_FINISH
    // A normal-dependent longitudinal offset shears vertical joints as
    // the flank rolls into the crown. Keep stations fixed along the hull.
    metal+=vec2(yardLength*.411,.51);
  #else
    metal+=vec2(yardLength*.411+sign(yardPos.x)*upright*step(yn.z,yn.x)*4.,.51);
  #endif
  float mottling=yardNoise(metal*.61);
  float coating=yardNoise(metal*2.8);
  float flecks=yardNoise(metal*27.);
  float pit=smoothstep(.73,.94,flecks)*nearSpecks;
  vec2 plate=metal/vec2(5.9,1.67);
  plate.x+=.5*mod(floor(plate.y),2.);
  vec2 edge=abs(fract(plate+.5)-.5)*vec2(5.9,1.67);
  float seam=yardLine(min(edge.x,edge.y),.014,pixel*.66)*nearPlates;
  #ifdef ABYSS_GALLERY
    // Fine joints on painted upper walls should recede before the waterline plating.
    // Attenuate subpixel seams so they do not turn into a dark grid at range.
    seam*=(1.-.78*smoothstep(4.,9.,yardPos.y))*mix(.24,1.,smoothstep(.07,.42,.028/pixel));
    nearPlates*=1.-.5*smoothstep(.08,.35,pixel);
  #endif
  float stud=length(vec2(edge.x-.082,(fract(plate.y*8.)-.5)*.20875));
  float rivet=yardLine(stud,.026,pixel*.6)*nearSpecks;
  #ifdef DECK_FINISH
    // Keep the high-contrast joint grid off the glazing and pale paint.
    seam*=.26+.34*coating;
    rivet*=.55;
  #endif
  float runoff=yardNoise(metal*vec2(5.2,.34));
  float rust=upright*smoothstep(.56,.9,runoff+.18*(coating-.5))*
             (.06+.24*mottling+.21*seam)*nearPlates;
  #ifdef SUB_FINISH
    rust*=.07+.48*smoothstep(.57,.94,mottling)*seam;
  #endif
  float stain=yardPos.y+.28*(mottling-.5)+.11*(coating-.5);
  float tide=1.-smoothstep(.16,.94,abs(stain));
  float salt=yardLine(abs(stain-.43),.085,pixel*.7)*upright;
  vec3 yPaint=diffuseColor.rgb;
  yPaint*=1.+(mottling-.5)*.17+nearPlates*((coating-.5)*.15+
          (yardHash(floor(plate))-.5)*.12)-.32*seam+.16*rivet-.24*pit;
  yPaint=mix(yPaint,vec3(.20,.079,.036),rust);
  yPaint*=1.-.22*tide;
  #ifdef SUB_FINISH
    yPaint+=vec3(.006,.007,.006)*salt*(.3+.7*runoff);
  #else
    yPaint+=vec3(.047,.053,.045)*salt*(.3+.7*runoff);
  #endif
  #ifdef DECK_FINISH
    // Broad bands of aged coating stay visible after the plate seams recede.
    // Project the flanks vertically and the walkways along the deck.
    float flank=yardNoise(yardPos.zy*vec2(.16,.21));
    float topcoat=yardNoise(yardPos.zx*vec2(.12,.5));
    float exposure=mix(topcoat,flank,upright)-.5;
    float hullSide=upright*smoothstep(1.,5.,abs(yardPos.x));
    float damp=1.-smoothstep(.25,4.2,yardPos.y+.7*(flank-.5));
    float landing=1.-smoothstep(.2,1.6,abs(yardPos.y-yardDeck+.27));
    float shade=hullSide*(.34*damp+.29*landing);
    yPaint*=1.-shade+exposure*mix(.47,.32,upright)*(1.-smoothstep(.7,2.6,pixel));
    yPaint=mix(yPaint,vec3(.055,.093,.10),hullSide*damp*.18);
  #endif
  float charred=0.;
  if(any(greaterThan(yardScars,vec3(0.)))){
    vec3 centers=vec3(${plumeOffsets.map(z=>z.toFixed(1)).join(',')});
    float edgeDist=10.;
    for(int i=0;i<3;i++){
      if(yardScars[i]<.5)continue;
      vec2 rel=vec2(yardPos.z-centers[i],yardPos.y-2.9);
      float radius=length(rel/vec2(6.1,3.4))/(.86+.14*yardScars[i]);
      edgeDist=min(edgeDist,radius+.62*(mottling-.5)+.36*(coating-.5));
    }
    charred=1.-smoothstep(.58,1.38,edgeDist);
    float torn=1.-smoothstep(.025,.18,abs(edgeDist-.83));
    vec3 scrape=vec3(.009,.012,.014)+vec3(.41,.37,.29)*torn*coating;
    yPaint=mix(yPaint,scrape,charred);
  }else if(yardLoss>.5){
    float span=clamp(yardLength*.056,3.4,12.);
    vec2 patchUV=vec2(yardPos.z,yardPos.y+.21*abs(yardPos.x));
    float spot=length((patchUV-vec2(-.16*yardLength,.72*span))/vec2(1.55,1.));
    if(yardLoss>1.5){
      spot=min(spot,length((patchUV-vec2(.19*yardLength,.83*span))/vec2(2.3,1.38)));
    }
    float ash=spot/span+.43*(mottling-.5)+.21*(coating-.5);
    charred=1.-smoothstep(.54,1.46,ash);
    vec3 soot=mix(vec3(.009,.008,.007),vec3(.118,.047,.019),smoothstep(.43,1.14,ash));
    yPaint=mix(yPaint,soot*(.67+.65*coating),charred*.94);
  }
  diffuseColor.rgb=max(vec3(0.),yPaint);
`

export function weatherHull(model){
  const clean=new Float32Array(3),scars={value:clean}
  const loss={value:0}
  const length={value:1}
  const materials=new Set()
  model.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.fabric||mesh.userData.fitting)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const bounds=mesh.geometry.boundingBox
    length.value=Math.max(length.value,bounds.max.z-bounds.min.z)
    for(const mat of [].concat(mesh.material))materials.add(mat)
  })
  model.userData.setDamage=(value,marks)=>{
    loss.value=value===2?2:value===1?1:0
    scars.value=marks??clean
    model.userData.setDeckDamage?.(loss.value)
  }
  for(const mat of materials){
    if(model.userData.deckFinish)mat.defines={...mat.defines,DECK_FINISH:1}
    if(model.userData.subFinish)mat.defines={...mat.defines,SUB_FINISH:1}
    const previous=mat.onBeforeCompile
    // Capture before wrapping. Three's default key is the hook source.
    const key=mat.customProgramCacheKey()+'|yard-v1|'+previous.toString()
    mat.customProgramCacheKey=()=>key
    mat.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer)
      shader.uniforms.yardScars=scars
      shader.uniforms.yardLoss=loss
      shader.uniforms.yardLength=length
      if(model.userData.deckFinish)shader.uniforms.yardDeck={value:model.userData.deckHeight}
      shader.vertexShader='varying vec3 yardPos;\nvarying vec3 yardNormal;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nyardPos=position;yardNormal=normal;')
      shader.fragmentShader=yardHeader+shader.fragmentShader
        .replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
        .replace('#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.17*charred+.12*pit-.19*tide,.16,1.);')
    }
    mat.needsUpdate=true
  }
  return model
}
