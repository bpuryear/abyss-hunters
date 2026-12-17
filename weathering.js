import {plumeOffsets} from './breach.js'
// Plate layout and weathering use model metres, independent of camera and time.
// Flat decks and end faces have their own projection so seams do not smear.
export const yardHeader=`
varying vec3 yardPos;
varying vec3 yardNormal;
uniform float yardLoss;
uniform vec3 yardScars;
uniform float yardLength;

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
  #if defined(ABYSS_SABLE_FINISH) || defined(ABYSS_ATLANTIC)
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
  float stud=length(vec2(edge.x-.082,(fract(plate.y*8.)-.5)*.20875));
  float rivet=yardLine(stud,.026,pixel*.6)*nearSpecks;
  #ifdef ABYSS_ATLANTIC
    seam*=.21;
    rivet*=.12;
  #endif
  #ifdef ABYSS_IOWA
    // Keep the old steel sheen without outlining a grid at patrol range.
    seam*=.17;
    rivet*=.27;
  #endif
  float runoff=yardNoise(metal*vec2(5.2,.34));
  #ifdef ABYSS_FORT
    seam*=.19;
    rivet*=.22;
  #endif
  #ifdef ABYSS_KRIVAK
    seam*=.15;
    rivet*=.30;
  #endif
  float rust=upright*smoothstep(.56,.9,runoff+.18*(coating-.5))*
             (.06+.24*mottling+.21*seam)*nearPlates;
  #ifdef SUB_FINISH
    rust*=.07+.48*smoothstep(.57,.94,mottling)*seam;
  #endif
  #ifdef ABYSS_IOWA
    rust*=.33;
  #endif
  #ifdef ABYSS_FORT
    rust*=.34;
  #endif
  float stain=yardPos.y+.28*(mottling-.5)+.11*(coating-.5);
  float tide=1.-smoothstep(.16,.94,abs(stain));
  float salt=yardLine(abs(stain-.43),.085,pixel*.7)*upright;
  #ifdef ABYSS_R05
    seam*=.12;
    rivet*=.24;
    rust*=.3;
  #endif
  vec3 yPaint=diffuseColor.rgb;
  yPaint*=1.+(mottling-.5)*.17+nearPlates*((coating-.5)*.15+
          (yardHash(floor(plate))-.5)*.12)-.32*seam+.16*rivet-.24*pit;
  #ifdef ABYSS_FORT
    // Cool shelter under the davits, dirt at the bases of the cargo cranes.
    float boats=(1.-smoothstep(.0,1.7,abs(yardPos.y-14.44)))*
      (1.-smoothstep(14.,15.,abs(yardPos.z+15.4)))*smoothstep(7.,8.,abs(yardPos.x));
    vec2 foot=vec2(abs(yardPos.x)-8.26,abs(yardPos.z-19.)-5.92);
    float crane=(1.-smoothstep(2.2,3.85,length(foot)))*
      (1.-smoothstep(0.,1.12,abs(yardPos.y-6.)));
    float shelter=(1.-smoothstep(0.,1.55,abs(yardPos.y-19.12)))*
      (1.-smoothstep(3.7,6.1,abs(yardPos.z+31.)))*upright;
    yPaint*=vec3(1.12,1.,.92)*(1.-max(.46*shelter,max(.56*boats,.51*crane)));
  #endif
  #ifdef ABYSS_SABLE_FINISH
    // Small rectangular tile courses on the fin replace the long steel
    // plate joints. Fade them before a tile falls below a few pixels.
    if(yardPos.y>sailBase.y+.4 && yardPos.y<11.9 &&
       abs(yardPos.z-sailBase.z)<sailBase.w && upright>.5){
      vec2 tile=metal/vec2(.54,.42);
      vec2 gap=abs(fract(tile+.5)-.5)*vec2(.54,.42);
      float joint=yardLine(min(gap.x,gap.y),.009,pixel*.65);
      float detail=1.-smoothstep(.035,.135,pixel);
      yPaint+=diffuseColor.rgb*(.32*seam-.16*rivet+
        detail*(.25*(yardHash(floor(tile))-.5)-.28*joint));
    }
  #endif
  yPaint=mix(yPaint,vec3(.20,.079,.036),rust);
  yPaint*=1.-.22*tide;
  #ifdef SUB_FINISH
    yPaint+=vec3(.006,.007,.006)*salt*(.3+.7*runoff);
  #else
    yPaint+=vec3(.047,.053,.045)*salt*(.3+.7*runoff);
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
    if(!mesh.isMesh)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const bounds=mesh.geometry.boundingBox
    length.value=Math.max(length.value,bounds.max.z-bounds.min.z)
    for(const mat of [].concat(mesh.material))materials.add(mat)
  })
  model.userData.setDamage=(value,marks)=>{
    loss.value=value===2?2:value===1?1:0
    scars.value=marks??clean
  }
  for(const mat of materials){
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
