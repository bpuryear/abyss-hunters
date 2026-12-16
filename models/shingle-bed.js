import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import {shingleSites} from '../shingle-sites.js'
import rocks from './shingle.json' with {type:'json'}

// The regional floor is a regular, indexed PlaneGeometry with a diagonal
// from bottom left to top right. Match that split under each stone vertex.
function groups(uniforms,common,grid){
  const material=new T.ShaderMaterial({
    vertexColors:true,uniforms:{...uniforms,heights:{value:grid}},
    vertexShader:`
      uniform sampler2D heights;
      uniform bool adaptiveShelf;
      attribute float island;
      varying vec3 p,face,tint;
      varying vec2 grainUV;
      float bottom(vec2 q){
        float cells=float(textureSize(heights,0).x-1);
        vec2 ij=(q/750.+.5)*cells;
        ivec2 i=ivec2(floor(ij));
        vec2 f=fract(ij);
        float b=texelFetch(heights,i+ivec2(1,0),0).r;
        float c=texelFetch(heights,i+ivec2(0,1),0).r;
        if(f.x+f.y<1.)
          return (1.-f.x-f.y)*texelFetch(heights,i,0).r+f.x*b+f.y*c;
        return (f.x+f.y-1.)*texelFetch(heights,i+ivec2(1,1),0).r+(1.-f.y)*b+(1.-f.x)*c;
      }
      void main(){
        vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
        float range=distance(center,cameraPosition);
        // Preserve nearby silhouettes. At low Adaptive widths bury the
        // complete cluster by 17 m. Otherwise hide the low faces by 23 m.
        float fade=adaptiveShelf?.30*smoothstep(12.,17.,range)
          :.10*smoothstep(14.,23.,range)+.20*smoothstep(23.,34.,range);
        // Use the stable yaw and size as seeds. Different amounts of
        // burial expose different fragments of the same glacial deposit.
        float seed=instanceMatrix[0].x;
        float exposure=fract(37.4*seed+island*(.39+seed*7.));
        float burial=.12*exposure*exposure;
        q.y=bottom(q.xz)+instanceMatrix[1].y*(position.y-burial-fade);
        p=(modelMatrix*vec4(q,1.)).xyz;
        mat3 m=mat3(instanceMatrix);
        vec3 adjusted=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
        face=normalize(mat3(modelMatrix)*m*adjusted);
        float pale=fract(21.6*seed+.618*island);
        vec3 mineral=mix(color,vec3(dot(color,vec3(.32,.38,.30))),.35+.53*pale);
        tint=min(mineral,vec3(.33))*(.60+.61*smoothstep(-.02,.12,position.y-burial))*(.84+.46*pale);
        grainUV=position.xz+position.y*vec2(.53,.78)+vec2(seed,pale)*11.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying vec3 face,tint;
      varying vec2 grainUV;
      void main(){
        vec3 ray=p-cameraPosition;
        float range=length(ray);
        vec3 L=normalize(vec3(lightAxis.x,.84,lightAxis.y));
        float diffuse=max(0.,dot(normalize(face),L));
        vec3 stone=tint*vec3(.59,1.23,1.36)*waterTint.rgb*(.43+.96*diffuse)*(2.6-1.55*sink);
        float mottle=n(grainUV*6.4);
        float fleck=texture2D(noiseField,grainUV*.12).r;
        stone*=.63+.53*mottle+.23*fleck;
        vec2 offset=vec2(p.x,max(0.,abs(p.z)-35.));
        float shade=exp(-dot(offset,offset)/210.+min(p.y,0.)*.032);
        float core=exp(-dot(offset,offset)/31.-max(0.,-p.y-2.7)*.48);
        stone*=(1.-.72*shade)*(1.-.82*core);
        gl_FragColor=vec4(mix(deep(ray/range),stone,exp(-.0061*range)),1.);
      }`
  })
  return rocks.flatMap(data=>{
    const g=unpack(data,gunzipSync(decode(data.data)).buffer)
    g.setAttribute('island',new T.BufferAttribute(gunzipSync(decode(data.islands)),1))
    const far=new T.BufferGeometry()
    for(const [key,attr] of Object.entries(g.attributes))far.setAttribute(key,attr)
    far.setIndex(g.index)
    far.setDrawRange(0,data.distant*3)
    return [g,far].map((geometry,i)=>{
      // One candidate per 4 m cell. The diameters are 46 and 68 m.
      const mesh=new T.InstancedMesh(geometry,material,(i?18:13)**2)
      mesh.count=0
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      return mesh
    })
  })
}

function contacts(sites,map){
  const pixels=map.image.data
  pixels.fill(0)
  for(const {x,z,scale} of sites){
    const u=x*3.2+255.5,v=z*3.2+255.5,r=3.8*scale
    for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(511,u+r);i++)for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(511,v+r);j++){
      const a=Math.max(0,1-((i-u)**2+(j-v)**2)/(r*r))
      pixels[512*j+i]=Math.max(pixels[512*j+i],144*a*a)
    }
  }
  map.needsUpdate=true
}

export function shingleBed(uniforms,common){
  const clip=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere()
  const eye=new T.Vector3(),matrix=new T.Matrix4(),scale=new T.Vector3()
  let version=-1,sites=[],meshes=[],grid
  return (floor,bed,camera,light)=>{
    for(const mesh of meshes){mesh.count=0;mesh.visible=false}
    if(!floor)return
    const {anchor,gravelShade,hasGravel}=floor.material.uniforms
    hasGravel.value=false
    const reduced=uniforms.adaptiveShelf?.value
    if(!bed||light&&!reduced)return
    const p=floor.geometry.attributes.position
    if(version!==p.version){
      version=p.version
      const {x:u,y:v}=anchor.value
      sites=shingleSites(bed,u,v)
      if(!sites.length)return
      const n=Math.sqrt(p.count)
      if(!grid){
        grid=new T.DataTexture(new Float32Array(p.count),n,n,T.RedFormat,T.FloatType)
        const map=new T.DataTexture(new Uint8Array(512*512),512,512,T.RedFormat)
        map.minFilter=map.magFilter=T.LinearFilter
        gravelShade.value=map
        meshes=groups(uniforms,common,grid)
        floor.add(...meshes)
      }
      for(let i=0;i<p.count;i++)grid.image.data[i]=p.getY(i)
      grid.needsUpdate=true
      for(const site of sites){
        site.x-=u
        site.z-=v
        // Culling and fade use the same plane as the vertex shader.
        const x=(site.x/750+.5)*(n-1),z=(site.z/750+.5)*(n-1)
        const i=Math.floor(x),j=Math.floor(z),k=j*n+i
        const a=x-i,b=z-j
        site.y=a+b<1?(1-a-b)*p.getY(k)+a*p.getY(k+1)+b*p.getY(k+n)
          :(a+b-1)*p.getY(k+n+1)+(1-b)*p.getY(k+1)+(1-a)*p.getY(k+n)
      }
      contacts(sites,gravelShade.value)
    }
    if(!sites.length)return
    floor.updateMatrixWorld()
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(floor.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    floor.worldToLocal(eye.copy(camera.position))
    // At low resolution keep the complete nearby clusters in two draws.
    // The shorter fade is finished before the normal 23 m index switch.
    const radius=reduced?17:34
    for(const site of sites){
      sphere.center.set(site.x,site.y,site.z)
      sphere.radius=1.6
      const d2=eye.distanceToSquared(sphere.center)
      if(d2>radius*radius||!frustum.intersectsSphere(sphere))continue
      const mesh=meshes[2*site.kind+(d2>23*23?1:0)]
      scale.set(1,.86+.14*Math.sin(5*site.angle),.82+.18*Math.cos(7*site.angle))
      matrix.makeRotationY(site.angle).scale(scale.multiplyScalar(site.scale))
      matrix.setPosition(site.x,site.y,site.z)
      mesh.setMatrixAt(mesh.count++,matrix)
    }
    for(const mesh of meshes){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,mesh.count*16)
      mesh.instanceMatrix.needsUpdate=true
      hasGravel.value=true
    }
  }
}
