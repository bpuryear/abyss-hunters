import * as T from 'three'
import {yardHeader} from './weathering.js'

// Boat-local height map for soft contact shade. Only substantial volumes
// block skylight. One single-channel texture per ship, built once in port.
export function deckShade(beam,scale){
  const width=128,height=512
  const heights=new Uint8Array(width*height)
  const sx=width/(beam*2+2),sz=height/(scale*2+2)
  const map=new T.DataTexture(heights,width,height,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  function box(x,y,z,w,h,l){
    if(Math.min(w,l)<.28||h<.16)return
    const value=Math.min(255,Math.round((y+h/2)*6))
    const left=Math.max(0,Math.round(width/2+(x-w/2)*sx))
    const right=Math.min(width,Math.round(width/2+(x+w/2)*sx))
    const start=Math.max(0,Math.round(height/2+(z-l/2)*sz))
    const end=Math.min(height,Math.round(height/2+(z+l/2)*sz))
    for(let r=start;r<end;r++)for(let i=r*width+left;i<r*width+right;i++)
      heights[i]=Math.max(value,heights[i])
  }
  return {box,map,uv:new T.Vector2(sx/width,sz/height)}
}

const header=yardHeader+`
uniform sampler2D deckHeight;
uniform bool tintedPanes;
uniform vec2 deckUV;
varying float finish;
float shelter(vec2 offset){
  float top=texture2D(deckHeight,.5+(yardPos.xz+offset)*deckUV).r*42.5;
  return smoothstep(.12,.45+length(offset)*.75,top-yardPos.y);
}
`
const paint=`
  vec3 axes=abs(yardNormal);
  float upFace=smoothstep(.5,.9,axes.y);
  vec2 uvPaint=axes.y>max(axes.x,axes.z)?yardPos.zx:
    (axes.x>axes.z?yardPos.zy:yardPos.xy);
  float footprint=max(.001,max(length(dFdx(uvPaint)),length(dFdy(uvPaint))));
  float grain=yardNoise(uvPaint*.47);
  float cloud=yardNoise(uvPaint*.16);
  float closeUp=1.-smoothstep(.2,.76,footprint);
  float wet=0.;
  grain=mix(.5,grain,1.-smoothstep(.55,2.0,footprint));
  if(finish<.5){
    // Welded strakes on the painted hull, worn vertically under deck drains.
    vec2 panel=uvPaint/vec2(6.4,1.65);
    panel.x+=.5*mod(floor(panel.y),2.);
    vec2 seam=abs(fract(panel+.5)-.5)*vec2(6.4,1.65);
    float joint=yardLine(min(seam.x,seam.y),.025,footprint*.65);
    float runoff=yardNoise(uvPaint*vec2(2.2,.19));
    float tide=yardPos.y+.38*(grain-.5)+.25*(runoff-.5);
    wet=1.-smoothstep(.3,2.9,tide);
    float erosion=smoothstep(.68,.98,runoff)*(.12+.14*cloud)*closeUp;
    diffuseColor.rgb*=.92+.32*(grain-.5)+.41*(cloud-.5)
      +closeUp*(.16*(yardHash(floor(panel))-.5)-.2*joint*min(1.,.07/footprint));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.083,.025),erosion);
    diffuseColor.rgb*=1.-.36*wet;
    diffuseColor.rgb+=vec3(.036,.048,.045)*yardLine(abs(tide-.56),.13,footprint)*grain;
  }else if(finish<1.5){
    float shine=pow(.5+.5*sin(yardPos.y*3.4+cloud),4.);
    vec3 glass=mix(vec3(.004,.013,.023),vec3(.068,.153,.18),.15*grain+.55*shine*closeUp);
    if(tintedPanes){
      // Keep a softer sky reflection over the baked pane colours.
      // The grazing highlight depends on the viewing angle.
      vec3 eye=normalize(vViewPosition);
      vec3 pane=normalize(vNormal);
      float edge=1.-abs(dot(eye,pane));
      float horizon=dot(reflect(-eye,pane),viewMatrix[1].xyz);
      float sky=smoothstep(-.38,.18,horizon+.12*(grain-.5));
      vec3 tint=diffuseColor.rgb*(.57+.52*sky)+vec3(.068,.105,.13)*(.18+.82*sky)*edge*edge;
      glass=mix(glass,tint,.5);
    }
    diffuseColor.rgb=glass;
  }else if(finish<2.5){
    diffuseColor.rgb*=.65+.45*grain;
  }else{
    diffuseColor.rgb*=.92+.23*(grain-.5)+.2*(cloud-.5);
    if(upFace>.0){
      float ao=.34*shelter(vec2(0.))+.165*(shelter(vec2(.92,.3))+
         shelter(vec2(-.92,-.3))+shelter(vec2(.3,-.92))+shelter(vec2(-.3,.92)));
      diffuseColor.rgb*=1.-.76*upFace*ao;
    }
  }
`

export function merchantPaint(shade,tintedPanes=false){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.deckHeight={value:shade.map}
    shader.uniforms.tintedPanes={value:tintedPanes}
    shader.uniforms.deckUV={value:shade.uv}
    shader.vertexShader='attribute float coatingType; varying float finish; varying vec3 yardPos; varying vec3 yardNormal;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfinish=coatingType;yardPos=position;yardNormal=normal;')
    shader.fragmentShader=header+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=finish<.5?.58-.28*wet:finish<1.5?.18:finish<2.5?.92:.51+.21*grain;`)
  }
  mat.addEventListener('dispose',()=>shade.map.dispose())
  return mat
}
