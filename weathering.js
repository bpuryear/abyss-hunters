import {plumeOffsets} from './breach.js'
// Plate layout and weathering use model metres, independent of camera and time.
// Flat decks and end faces have their own projection so seams do not smear.
export const yardHeader=`
varying vec3 yardPos;
varying vec3 yardNormal;
uniform float yardLoss;
uniform vec3 yardScars;
uniform float yardLength;
#ifdef ABYSS_MOUNTS
flat varying float yardMount;
#endif
#ifdef ABYSS_STEEL
uniform sampler2D deckTop;
#endif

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
  #ifdef ABYSS_GALLERY
    // Fine joints on painted upper walls should recede before the waterline plating.
    seam*=1.-.78*smoothstep(4.,9.,yardPos.y);
  #endif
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
  #ifdef ABYSS_KRIVAK
    seam*=.15;
    rivet*=.30;
  #endif
  float rust=upright*smoothstep(.56,.9,runoff+.18*(coating-.5))*
             (.06+.24*mottling+.21*seam)*nearPlates;
  #ifdef ABYSS_ESCORT_PAINT
    rust*=.55;
  #endif
  #ifdef SUB_FINISH
    rust*=.07+.48*smoothstep(.57,.94,mottling)*seam;
  #endif
  #ifdef ABYSS_IOWA
    rust*=.33;
  #endif
  float stain=yardPos.y+.28*(mottling-.5)+.11*(coating-.5);
  float tide=1.-smoothstep(.16,.94,abs(stain));
  float salt=yardLine(abs(stain-.43),.085,pixel*.7)*upright;
  #ifdef ABYSS_R05
    seam*=.12;
    rivet*=.24;
    rust*=.3;
  #endif
  #ifdef ABYSS_PACIFIC
    // Paint chips collect along plate joints and in damp streaks. Avoid
    // covering every exposed platform with the same black stipple.
    float wear=1.-smoothstep(.025,.18,min(edge.x,edge.y));
    pit*=.25+.50*wear+.25*smoothstep(.65,.95,runoff);
    // Scuffed non-skid catches the light unevenly. Keep the small grain
    // off vertical shields and fade before the noise becomes subpixel.
    float tread=smoothstep(.8,.97,yardNormal.y)*(1.-yardMount)*nearSpecks;
    float grit=(flecks-.5)*tread*(1.-smoothstep(.32,.59,diffuseColor.g));
    rust*=.53;
  #endif
  vec3 yPaint=diffuseColor.rgb;
  yPaint*=1.+(mottling-.5)*.17+nearPlates*((coating-.5)*.15+
          (yardHash(floor(plate))-.5)*.12)-.32*seam+.16*rivet-.24*pit;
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
  #ifdef ABYSS_STEEL
  // Packed colours are linear. Isolate midtone gray walls before lighting,
  // leaving boot topping, antifouling, white markings and canvas alone.
  vec3 enamel=diffuseColor.rgb;
  float spread=max(enamel.r,max(enamel.g,enamel.b))-min(enamel.r,min(enamel.g,enamel.b));
  float neutralPaint=smoothstep(.055,.145,enamel.g)*(1.-smoothstep(.38,.62,spread/max(.05,enamel.g)));
  float steelMask=upright*neutralPaint*(1.-smoothstep(.44,.61,enamel.g));
  // Broad sun bleaching and a few locally renewed sections. Keep the
  // repaint inside each course and soften its edges at patrol distance.
  float bleach=yardNoise(metal*vec2(.071,.23));
  float renewed=smoothstep(.81,.98,yardHash(floor(plate)))*
    smoothstep(.03,.16+pixel,min(edge.x,edge.y))*nearPlates;
  float spray=1.-smoothstep(.45,3.9,stain+.68*(bleach-.5));
  float wash=yardNoise(metal*vec2(1.25,.19));
  float streak=smoothstep(.63,.91,wash+.18*(runoff-.5)*nearPlates)*
    (1.-smoothstep(.34,1.3,pixel))*(1.-renewed);
  // The sky fill is cyan. Return some red to the steel in shade and
  // let the upper works catch more light than the spray-darkened side.
  vec3 haze=yPaint*vec3(1.48,1.14,1.05);
  haze*=1.+.34*(bleach-.5)+.085*smoothstep(5.,13.,yardPos.y)-.14*spray;
  haze*=1.-streak*vec3(.105,.178,.212)*(.64+.65*spray);
  haze=mix(haze,enamel*vec3(1.17,.96,.96),.45*renewed);
  yPaint=mix(yPaint,haze,steelMask);
  // Red stores top height in eighths of a metre, green local sky
  // obstruction. Below a roof, shade the deck but avoid casting a high
  // mast all the way down the ship. Keep the moving mounts out of the bake.
  // A platform shadow spans metres. Let it outlast the narrow plate
  // seams, fading before individual quarter-metre samples can sparkle.
  float deckRange=1.-smoothstep(.38,1.65,pixel);
  float receiver=smoothstep(.74,.96,yardNormal.y)*deckRange*smoothstep(.1,2.,yardPos.y);
  if(receiver>0.){
    vec2 cover=texture2D(deckTop,yardPos.xz/vec2(32.,256.)+.5).rg;
    float delta=cover.r*31.875-yardPos.y;
    float canopy=smoothstep(.15,.54,delta)*(1.-.62*smoothstep(5.,15.,delta));
    float footing=cover.g*smoothstep(-.4,-.08,delta);
    yPaint*=1.-receiver*max(.55*canopy,.75*footing);
  }
  #endif
  #ifdef ABYSS_ESCORT_PAINT
    // Reuse the existing paint grain. Dark wet steel on the lower hull
    // gives way to chalked paint above and cooler horizontal non-skid.
    vec3 coat=diffuseColor.rgb;
    float chroma=max(coat.r,max(coat.g,coat.b))-min(coat.r,min(coat.g,coat.b));
    float grey=smoothstep(.025,.105,coat.g)*(1.-smoothstep(.37,.64,chroma/max(.05,coat.g)));
    float sidePaint=upright*grey*(1.-yardMount)*(1.-smoothstep(.49,.68,coat.g));
    float damp=1.-smoothstep(.55,2.85,stain+.35*(runoff-.5));
    float streak=smoothstep(.71,.98,runoff+.15*(coating-.5))*nearPlates;
    float dry=smoothstep(4.5,8.5,yardPos.y);
    yPaint*=1.+sidePaint*(.06+.16*dry-.43*damp-streak*vec3(.04,.095,.13));
    float nonSkid=smoothstep(.79,.98,yardNormal.y)*(1.-yardMount)*
      (1.-smoothstep(.12,.24,coat.g))*smoothstep(.02,.07,coat.g);
    yPaint*=1.+nonSkid*(-.22+.22*(coating-.5)*nearPlates);
  #endif
  #ifdef ABYSS_PACIFIC
    // Hull-space stains would travel across a mechanism as it trains.
    // Keep the packed shading on the fittings, including their recesses.
    float brass=yardMount*smoothstep(.06,.22,diffuseColor.r-diffuseColor.b);
    float iron=yardMount*(1.-smoothstep(.11,.24,diffuseColor.g))*(1.-brass);
    // Dry paint on raised structures loses some of the blue sky cast.
    float upper=smoothstep(2.,6.,yardPos.y)*upright;
    float drip=smoothstep(.66,.96,runoff+.14*(coating-.5))*nearPlates;
    yPaint*=1.+grit*.15+upper*(vec3(.35,.075,.01)-vec3(.16,.20,.23)*drip);
    vec3 fitting=diffuseColor.rgb*vec3(1.29,1.17,1.08);
    yPaint=mix(yPaint,fitting*(1.+.24*iron),yardMount);
  #elif defined(ABYSS_ENAMEL)
    // Moving fittings carry their own baked recess shading. Hull-space
    // seams and pits would otherwise slide across the painted shields.
    yPaint=mix(yPaint,diffuseColor.rgb*vec3(1.13,1.06,1.01),yardMount);
  #endif
  #ifdef ABYSS_MOUNTS
    pit*=1.-yardMount;
    tide*=1.-yardMount;
    mottling=mix(mottling,.5,yardMount);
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
    if(!mesh.isMesh||mesh.userData.fabric)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const bounds=mesh.geometry.boundingBox
    length.value=Math.max(length.value,bounds.max.z-bounds.min.z)
    for(const mat of [].concat(mesh.material))materials.add(mat)
  })
  model.userData.setDamage=(value,marks)=>{
    loss.value=value===2?2:value===1?1:0
    scars.value=marks??clean
  }
  const {mountStart}=model.userData
  for(const mat of materials){
    if(mountStart!==undefined){
      mat.defines={...mat.defines,ABYSS_MOUNTS:1}
      if(!mat.defines.ABYSS_ENAMEL)mat.defines.ABYSS_PACIFIC=1
    }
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
      if(mountStart!==undefined)shader.uniforms.mountStart={value:mountStart}
      shader.vertexShader=`varying vec3 yardPos;
        varying vec3 yardNormal;
        #ifdef ABYSS_MOUNTS
          uniform int mountStart;
          flat varying float yardMount;
        #endif
        `+
        shader.vertexShader.replace('#include <begin_vertex>',
          `#include <begin_vertex>
          yardPos=position;yardNormal=normal;
          #ifdef ABYSS_MOUNTS
            yardMount=float(gl_VertexID>=mountStart);
          #endif
          `)
      shader.fragmentShader=yardHeader+shader.fragmentShader
        .replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
        .replace('#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          #ifdef ABYSS_PACIFIC
            roughnessFactor-=.09*yardMount+.30*iron+.32*brass+.14*grit;
          #endif
          roughnessFactor=clamp(roughnessFactor+.17*charred+.12*pit-.19*tide,.16,1.);`)
    }
    mat.needsUpdate=true
  }
  return model
}
