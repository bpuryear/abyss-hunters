import {Box3,DataTexture,LinearFilter,RGFormat,Vector4} from 'three'

// Top-down orthographic height of the static hull, in local metres. Ignore
// winding, indexed LOD range, animated equipment and everything below water.
export function deckMap(g){
  const position=g.attributes.position,indices=g.index.array
  const box=g.boundingBox??new Box3().setFromBufferAttribute(position)
  const dx=box.max.x-box.min.x,dz=box.max.z-box.min.z
  const scale=Math.min(4,1024/Math.max(dx,dz))
  // The border keeps horizontal taps from wrapping onto the next row.
  const r=Math.max(1,Math.round(.82*scale))
  const width=Math.ceil(dx*scale)+2*r,height=Math.ceil(dz*scale)+2*r
  const x0=box.min.x-r/scale,z0=box.min.z-r/scale
  const heights=new Uint16Array(width*height)
  // Walk spans instead of each triangle's entire bounding rectangle.
  // This matters for narrow diagonals across a long flight deck.
  for(let i=0;i<indices.length;i+=3){
    let a=indices[i],b=indices[i+1],c=indices[i+2]
    if(position.getZ(a)>position.getZ(b)){const t=a;a=b;b=t}
    if(position.getZ(b)>position.getZ(c)){const t=b;b=c;c=t}
    if(position.getZ(a)>position.getZ(b)){const t=a;a=b;b=t}
    const az=(position.getZ(a)-z0)*scale-.5,cz=(position.getZ(c)-z0)*scale-.5
    if(Math.ceil(az)>cz||cz===az)continue
    const ay=position.getY(a),by=position.getY(b),cy=position.getY(c)
    if(ay<=0&&by<=0&&cy<=0)continue
    const ax=(position.getX(a)-x0)*scale-.5,bx=(position.getX(b)-x0)*scale-.5
    const cx=(position.getX(c)-x0)*scale-.5,bz=(position.getZ(b)-z0)*scale-.5
    const det=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
    if(Math.abs(det)<1e-8)continue
    const dhdx=256*((by-ay)*(cz-az)-(cy-ay)*(bz-az))/det
    const dhdz=256*((cy-ay)*(bx-ax)-(by-ay)*(cx-ax))/det
    const ac=(cx-ax)/(cz-az)
    const ab=bz===az?0:(bx-ax)/(bz-az)
    const bc=cz===bz?0:(cx-bx)/(cz-bz)
    for(let row=Math.ceil(az);row<=cz;row++){
      const long=ax+(row-az)*ac
      const short=row<bz||bz===cz?ax+(row-az)*ab:bx+(row-bz)*bc
      const left=Math.ceil(Math.min(long,short)),right=Math.floor(Math.max(long,short))
      let h=ay*256+(left-ax)*dhdx+(row-az)*dhdz
      for(let col=left;col<=right;col++,h+=dhdx){
        const j=row*width+col
        heights[j]=Math.max(heights[j],Math.round(h))
      }
    }
  }
  // A single texel of high rigging would shade as heavily as a wall.
  // Limit its apparent rise unless there is support on both axes. Keep
  // the original heights for all neighbour reads to avoid scan-order bias.
  const data=new Uint8Array(2*width*height)
  const high=Math.max(1,box.max.y),quantize=255/high
  for(let i=width;i<heights.length-width;i++){
    if(!heights[i])continue
    const support=Math.min(Math.max(heights[i-1],heights[i+1]),
      Math.max(heights[i-width],heights[i+width]))
    const value=Math.min(heights[i],support+80)
    data[2*i]=Math.round(value*(quantize/256))
  }
  // Store occlusion at the top surface in the second channel. Lower
  // surfaces use the interpolated height to recover cover from above.
  const close=new Float32Array(512),far=new Float32Array(512)
  function curve(t){
    t=Math.min(1,Math.max(0,t))
    return t*t*(3-2*t)
  }
  for(let k=0;k<512;k++){
    const dh=(k-256)/quantize
    close[k]=curve((dh-.095)/.755)
    far[k]=curve((dh-.29)/2.06)*.43
  }
  // Differences between any two bytes are in [-255,255]. Use the
  // curves above to avoid a smoothstep per tap in the inner loop.
  const row=2*width
  for(let j=r*row;j<data.length-r*row;j+=2){
    if(!data[j])continue
    const base=256-data[j]
    const axial=close[base+data[j-2]]+close[base+data[j+2]]+
      close[base+data[j-row]]+close[base+data[j+row]]
    const diagonal=close[base+data[j-row-2]]+close[base+data[j-row+2]]+
      close[base+data[j+row-2]]+close[base+data[j+row+2]]
    const wide=far[base+data[j-2*r]]+far[base+data[j+2*r]]+
      far[base+data[j-r*row]]+far[base+data[j+r*row]]
    const shade=axial+.71*diagonal+wide
    data[j+1]=Math.round(Math.min(.56,shade*.12)*255)
  }
  const map=new DataTexture(data,width,height,RGFormat)
  map.magFilter=map.minFilter=LinearFilter
  map.userData.projection=new Vector4(x0,z0,scale/width,scale/height)
  map.userData.high=high
  map.needsUpdate=true
  return map
}

const header=`
  uniform sampler2D deckHeight;
  uniform vec4 deckProjection;
  uniform bool deckShade;
  uniform float deckHigh;
  float skyBlock(vec3 point){
    vec2 uv=(point.xz-deckProjection.xy)*deckProjection.zw;
    vec2 sampleDeck=texture2D(deckHeight,uv).rg;
    float cover=smoothstep(.175,1.25,sampleDeck.r*deckHigh-point.y);
    return mix(sampleDeck.g,.54,cover);
  }
`
const apply=`
  if(deckShade && yardPos.y>.3 && abs(yardNormal.y)>.8 && pixel<.45){
    float exposure=smoothstep(.8,.98,abs(yardNormal.y))*(1.-smoothstep(.10,.45,pixel));
    float shade=skyBlock(yardPos)*exposure;
    outgoingLight*=vec3(1.)-vec3(1.,.94,.85)*shade;
  }
`

export function deckShading(mesh){
  const mat=mesh.material
  const high={value:0}
  const enabled={value:false},texture={value:null},projection={value:new Vector4()}
  mesh.geometry.addEventListener('dispose',()=>texture.value?.dispose())
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'|deck-shading'
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.deckHeight=texture
    shader.uniforms.deckProjection=projection
    shader.uniforms.deckShade=enabled
    shader.uniforms.deckHigh=high
    shader.fragmentShader=header+shader.fragmentShader.replace('#include <opaque_fragment>',
      apply+'\n#include <opaque_fragment>')
  }
  return near=>{
    if(near&&!texture.value){
      texture.value=deckMap(mesh.geometry)
      high.value=texture.value.userData.high
      projection.value=texture.value.userData.projection
    }
    enabled.value=near
  }
}
