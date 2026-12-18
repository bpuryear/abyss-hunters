import * as T from 'three'
import {coasts} from './coasts.js'
import {floorRange} from './floor-mesh.js'
import {centers} from './centers.js'

const factor=52
const step=.44
const radius=101
const size=radius*2+1

// The shader uses unmodified positions. Bound only indexed land cells,
// keeping both triangles and all four corners together at block seams.
function coastVisibility(mesh,stride){
  const {index,attributes:{position}}=mesh.geometry
  const blocks=new Map(),point=new T.Vector3()
  for(let i=0;i<index.count;i+=6){
    const first=index.getX(i)
    const key=Math.floor(first/stride/16)*stride+Math.floor((first%stride)/16)
    if(!blocks.has(key))blocks.set(key,new T.Box3())
    const box=blocks.get(key)
    for(let j=i;j<i+6;j++)box.expandByPoint(point.fromBufferAttribute(position,index.getX(j)))
  }
  const bounds=[...blocks.values()]
  // Allow for float rounding, including the compressed height scale.
  for(const box of bounds)box.expandByScalar(1)
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  return camera=>{
    mesh.updateWorldMatrix(true,false)
    clip.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
    clip.premultiply(camera.projectionMatrix)
    frustum.setFromProjectionMatrix(clip)
    // Leave the precision-sensitive far clip to WebGL.
    frustum.planes[4].constant=Infinity
    for(const box of bounds)if(frustum.intersectsBox(box))return true
    return false
  }
}

// Sample the actual land outlines on a regular lattice around the selected
// stop. An inland distance field lifts the coast without inventing islands.
function landField(rings,x0,y0){
  const field=new Float32Array(size*size)
  for(let j=0;j<size;j++){
    const y=y0+(j-radius)*step
    for(const ring of rings){
      const cuts=[]
      for(let i=1;i<ring.length;i++){
        const [a,b]=ring[i-1],[c,d]=ring[i]
        if((b>y)!==(d>y))cuts.push(a+(c-a)*(y-b)/(d-b))
      }
      cuts.sort((a,b)=>a-b)
      for(let k=1;k<cuts.length;k+=2){
        const left=Math.max(0,Math.ceil(radius+(cuts[k-1]-x0)/step))
        const end=Math.min(size,Math.ceil(radius+(cuts[k]-x0)/step))
        for(let i=left;i<end;i++)field[j*size+i]=100
      }
    }
  }
  for(const d of [1,-1]){
    const row=d*size
    for(let n=0;n<field.length;n++){
      const i=d===1?n:field.length-1-n
      if(!field[i])continue
      if(i<size||i>=field.length-size||i%size===0||i%size===size-1){
        field[i]=1
      }else{
        field[i]=Math.min(field[i],field[i-d]+1,field[i-row]+1,
          field[i-row-d]+1.414,field[i-row+d]+1.414)
      }
    }
  }
  return field
}

function hash(x,y){
  let n=Math.imul(x,17394317)^Math.imul(y,1073676287)
  n=Math.imul(n^n>>>16,1640531513)
  return ((n^n>>>13)>>>0)/4294967296
}
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
  return (1-y)*((1-x)*hash(i,j)+x*hash(i+1,j))+y*((1-x)*hash(i,j+1)+x*hash(i+1,j+1))
}

// These are original regional impressions. The elevations are fictional.
const palettes=[
  [0x343a3d,0x787951,0xb6b3a4,127], // basalt, moss, pale lava
  [0x273d39,0x597047,0x567463,169], // wooded ridges
  [0x30383f,0x626b69,0xe2e4df,215], // sharp ridges and snow
  [0x634d3f,0xb19a6e,0x736761,116]  // limestone and dry slopes
]
// Signed grids keep metres on all three axes. Legacy charts retain their
// scenic silhouette and compression. All vertices share the chart origin.
export function coastRange(index,job,bed=null,surfaceOnly=false,lensPlane=null){
  const group=new T.Group()
  const [x0,y0]=centers[index][job]
  const fallback=landField(coasts[index],x0,y0)
  // Every other sample hits a 500 m chart-cell centre exactly. Keep
  // partial cells at the survey boundary out of the shoreline.
  const half=bed?178:radius
  const spacing=bed?0.25:step
  const stride=half*2+1
  const land=new Uint8Array(stride*stride)
  const [rock,grass,summit,scale]=palettes[index]
  const stone=new T.Color(rock),soil=new T.Color(grass),high=new T.Color(summit)
  const tint=new T.Color()
  const pos=new Float32Array(land.length*3)
  const color=new Float32Array(land.length*3)
  const faces=[]
  const units=bed?1000:factor
  for(let j=0;j<stride;j++)for(let i=0;i<stride;i++){
    const u=(i-half)*spacing,v=(j-half)*spacing,x=x0+u,y=y0+v,k=j*stride+i
    const d=fallback[Math.round(radius+v/step)*size+Math.round(radius+u/step)]*step
    const sampled=bed?.elevation(u*1000,v*1000)
    // 2 indicates an uncharted vertex. Do not create a false cliff
    // or connect indexed triangles to placeholder coordinates.
    if(bed&&!Number.isFinite(sampled))land[k]=2
    else land[k]=bed?Number(sampled>=0):Number(d>0)
    let height=sampled
    if(!Number.isFinite(height)){
      height=-7
      if(d){
        const a=noise(x*.074,y*.103)
        const ridge=1-Math.abs(noise((x+y*.36)*.21,y*.119)*2-1)
        const slope=1-Math.exp(-d/(index===2?2.2:3.8))
        const rough=index===2?.51:.245
        height=5+scale*((.15+.55*a+.39*ridge)*slope+
          rough*(noise(x*.66,y*.52)-.44)+.066*hash(i,j))
      }
    }
    pos[k*3]=u*units
    pos[k*3+1]=height
    pos[k*3+2]=-v*units
    const grit=hash(i,j)
    const vegetation=d?T.MathUtils.smoothstep(d,.35,2.1)*(.36+.62*noise(x*.66,y*.52)):0
    const snow=T.MathUtils.smoothstep(height/(bed?700:scale)+.145*grit,.61,.88)
    tint.copy(stone).lerp(soil,vegetation).lerp(high,snow).multiplyScalar(.39+.47*grit).toArray(color,k*3)
    if(i&&j&&(land[k]|land[k-1]|land[k-stride]|land[k-stride-1])===1){
      faces.push(k-stride-1,k-stride,k-1,k-1,k-stride,k)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.BufferAttribute(color,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  // Preserve directional sunlight, fading distant slopes into the same haze
  // as the ocean. The submerged side of the mesh terminates below the waves.
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // Fractured strata break up the interpolated facets. Use a local position
  // so the pattern remains attached to the rock through camera rotations.
  // In patrol the whole ridge is hidden underwater. A dry eye in a wave
  // trough can sit below mean sea level and still see the shoreline.
  const clipNear=bed&&!surfaceOnly
  material.customProgramCacheKey=()=>bed?(clipNear?'regional-coast':'surface-coast'):'scenic-coast'
  material.onBeforeCompile=shader=>{
    // Only the regional coast has a metre-scale waterline. A 250 m
    // shore triangle can cut through the eye even when the fine floor
    // leaves three metres of clearance. Let the latter own nearby terrain.
    if(lensPlane)shader.uniforms.lensPlane=lensPlane
    const varyings='varying vec3 stonePos;\n'+(clipNear?'varying float belowSea;\n':'')
    shader.vertexShader=varyings+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n stonePos=position;'+(clipNear?' belowSea=modelMatrix[3].y-cameraPosition.y;':''))
    shader.fragmentShader=(lensPlane?'uniform vec4 lensPlane;\n':'')+varyings+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${lensPlane?'if(lensPlane.w>0. && dot(lensPlane.xyz,vViewPosition*mat3(viewMatrix))>0.)discard;':''}
      ${clipNear?`if(belowSea>0. && dot(vViewPosition,vViewPosition)<${floorRange**2}.)discard;`:''}
      vec3 q=stonePos*.089;
      float ledge=sin(q.y*4.+q.x*.41+sin(q.z*.51)+sin(q.x*1.26));
      float grit=fract(sin(dot(floor(q*2.),vec3(13.,53.,27.)))*34567.);
      diffuseColor.rgb*=.79+.18*ledge+.43*grit;
    `).replace('#include <fog_fragment>',`
      ${bed?`// Same angular haze as the scenic backdrop, with real depth testing.
      #ifdef USE_FOG
        float haze=vFogDepth*fogDensity*.052;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-haze*haze));
      #endif`:'#include <fog_fragment>'}
      float foot=exp(-max(stonePos.y,0.)*.057);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.72,.56,.48),foot*.44);
    `)
  }
  const ridge=new T.Mesh(geometry,material)
  ridge.userData.inView=coastVisibility(ridge,stride)
  group.add(ridge)
  return group
}
