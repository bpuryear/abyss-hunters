import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import {kelpSites} from '../kelp.js'
import data from './kelp.json' with {type:'json'}

// Columns are the retained vertices in first-use order. Only vertices
// dropped by the distant draw need to read their destination. Each pair
// of rows stores one form's positions and normals. All share row 6 for tint.
function destinations(g){
  const kept=[...new Set(data.distant)]
  const rgba=new Float32Array(kept.length*7*4)
  function row(y,attr,scale=1){
    for(const [x,i] of kept.entries()){
      if(y>=2&&y<6&&i<data.forms.bladeStart)continue
      const k=4*(y*kept.length+x)
      for(let c=0;c<3;c++)rgba[k+c]=attr.getComponent(i,c)*scale
    }
  }
  const a=g.attributes
  row(0,a.position)
  row(1,a.normal)
  row(2,a.fanPosition,2)
  row(3,a.fanNormal)
  row(4,a.spirePosition,2)
  row(5,a.spireNormal)
  row(6,a.color)
  const texture=new T.DataTexture(rgba,kept.length,7,T.RGBAFormat,T.FloatType)
  texture.needsUpdate=true
  return texture
}

// The art studio's four orthogonal surge poses reduce to a single wave
// in local Y-up coordinates. Stipes and holdfasts below 38 cm stay fixed.
function stand(uniforms,common){
  const geometry=unpack(data,gunzipSync(decode(data.data)).buffer)
  // Both LODs can pick a silhouette per plant without adding batches.
  const {bladeStart}=data.forms
  for(const name of ['fan','spire']){
    const bytes=gunzipSync(decode(data.forms[name]))
    const poses=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)
    const stride=(data.vertices-bladeStart)*3
    for(const [i,attr] of ['Position','Normal'].entries()){
      const values=new Int16Array(data.vertices*3)
      values.set(poses.subarray(i*stride,(i+1)*stride),bladeStart*3)
      geometry.setAttribute(name+attr,new T.BufferAttribute(values,3,true))
    }
  }
  geometry.setAttribute('collapse',new T.BufferAttribute(gunzipSync(decode(data.collapse)),1))
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:{...uniforms,targets:{value:destinations(geometry)},swellTime:{value:0},reduced:{value:false}},
    vertexShader:`
      uniform float swellTime;
      uniform bool reduced;
      attribute vec3 fanPosition,fanNormal,spirePosition,spireNormal;
      uniform highp sampler2D targets;
      attribute float habit,cover,collapse;
      varying vec3 p,normalSea,albedo;
      varying float ambient,stone;
      varying vec3 ribbon;
      void main(){
        mat4 basis=modelMatrix*instanceMatrix;
        vec3 root=basis[3].xyz;
        vec3 blade=position,n=normal,pigment=color;
        int row=0;
        if(gl_VertexID>=${bladeStart}){
          if(habit<.333333){
            blade=2.*fanPosition;
            n=fanNormal;
            row=2;
          }else if(habit<.666667){
            blade=2.*spirePosition;
            n=spireNormal;
            row=4;
          }
        }
        // LOD selection uses the floor point before root burial. Move
        // extra vertices into retained corners before animating them.
        float dist=distance(root+vec3(0.,.068*instanceMatrix[1].y,0.),cameraPosition);
        float w=smoothstep(20.,24.9,dist);
        stone=gl_VertexID<${data.ranges[0].vertices}?1.:0.;
        if(stone>.5&&gl_VertexID>=${data.ranges[0].chipStart}){
          // All corners of one chip share a buried destination. Use it as
          // a stable seed and hide the chip vertically before morphing.
          float wear=fract(37.4*habit+collapse*(.39+7.*habit));
          float sand=fract(53.*habit);
          blade.y-=.012+.14*wear*wear+.12*sand*sand+.14*smoothstep(12.,20.,dist);
          pigment*=.75+.49*fract(21.6*habit+.618*collapse);
        }
        if(collapse>0.&&w>0.){
          int x=int(collapse)-1;
          blade=mix(blade,texelFetch(targets,ivec2(x,row),0).xyz,w);
          n=mix(n,texelFetch(targets,ivec2(x,row+1),0).xyz,w);
          pigment=mix(pigment,texelFetch(targets,ivec2(x,6),0).xyz,w);
        }
        // The coarse strip samples only the bright outer edges. Carry a
        // transverse coordinate so the centre keeps its deeper green.
        // The lowest Adaptive steps also draw strips in the foreground.
        if(reduced){
          w=1.;
          // A 12–18 mm stem often falls between samples at 480 px.
          // Broaden its two opposite edges without moving the centre.
          if(gl_VertexID>=${data.ranges[0].vertices}&&gl_VertexID<${bladeStart}){
            blade.xz+=.012*n.xz;
          }
        }
        int id=gl_VertexID-${bladeStart};
        float u=float(max(id,0)%4)/3.;
        ribbon=vec3(mix(u,step(.5,u),w),blade.y,w);
        if(stone>.5)ribbon.xy=blade.xz+vec2(habit*11.);
        float h=max(0.,blade.y-.38);
        // Stable per-site variation. Keep the roots and common period fixed.
        float flex=.85+.15*fract(17.*habit);
        float spread=1.+(.08-.13*fract(11.*habit))*smoothstep(.0,.58,h);
        blade.xz*=spread;
        n.y*=spread;
        float phase=1.25663706*swellTime-3.4*h+.88*blade.x-.49*blade.z+instanceMatrix[0].x*3.+.34*(fract(41.*habit)-.5);
        // Leaf cover reduces diffuse skylight near the roots, leaving the
        // directional light and exposed blade tips free to catch highlights.
        ambient=1.-(.07+.47*cover)*(1.-smoothstep(.0,.7,h));
        // Only the free blade can surge or lean in the shared current.
        float keelGap=length(vec3(root.x,min(0.,root.y+5.),max(0.,abs(root.z)-43.)));
        float freeBlade=smoothstep(.4,2.6,keelGap);
        h*=freeBlade;
        blade+=h*vec3(.134*sin(phase),-.041*sin(phase),-.059*cos(phase));
        blade.y*=mix(.09,1.,freeBlade);
        float range=distance(root,cameraPosition);
        // Sink the pale bases into the shelf. Keep the stalks connected.
        blade.y-=.034*smoothstep(12.,20.,dist)*(1.-smoothstep(.2,.38,blade.y));
        blade.y-=.077+.014*fract(habit*32.)+1.45*smoothstep(54.,84.,range);
        p=(basis*vec4(blade,1.)).xyz;
        // A shared current gives the differently rotated plants a common lean.
        p.xz+=mat2(modelMatrix[0].xz,modelMatrix[2].xz)*vec2(.32,-.14)*h*h*flex*length(instanceMatrix[0].xyz);
        normalSea=normalize(mat3(basis)*n);
        vec3 olive=mix(vec3(.77,1.05,.91),vec3(1.10,.94,.74),habit);
        albedo=stone>.5?pigment:olive*pigment;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying vec3 normalSea,albedo;
      varying float ambient,stone;
      varying vec3 ribbon;
      void main(){
        vec3 ray=p-cameraPosition;
        float range=length(ray);
        vec3 L=normalize(vec3(lightAxis.x,.84,lightAxis.y));
        float exposure=dot(normalize(normalSea),L);
        float broad=1.-smoothstep(.18,.68,fwidth(ribbon.x));
        if(stone>.5){
          // Opaque stone catches light on the sunward face only.
          vec3 mineral=mix(albedo,vec3(.17),.43)*vec3(.59,1.27,1.39)*waterTint.rgb;
          mineral*=.63+.53*n(ribbon.xy*8.)+.23*texture2D(noiseField,ribbon.xy*.12).r;
          mineral*=(.54*ambient+.82*max(0.,exposure))*(2.6-1.55*sink);
          gl_FragColor=vec4(mix(deep(ray/range),mineral,exp(-.0061*range)),1.);
          return;
        }
        float light=.62*ambient+.84*abs(exposure);
        // Preserve thin tips when the blade spans only a few pixels.
        float fold=4.*ribbon.x*(1.-ribbon.x)*ribbon.z*broad;
        float ribs=.92+.18*sin(24.*ribbon.y+4.*ribbon.x);
        vec3 olive=albedo*(1.-vec3(.48,.38,.40)*fold*ribs);
        vec3 frond=olive*vec3(.86,1.37,1.72)*light*waterTint.rgb+vec3(.013,.058,.065);
        frond=mix(frond,frond*vec3(.46,.64,.84),1.-smoothstep(2.,9.,range));
        gl_FragColor=vec4(mix(deep(ray/range),frond,exp(-.019*range)),1.);
      }`
  })
  const distant=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(geometry.attributes))distant.setAttribute(name,attr)
  distant.setIndex(data.distant)
  // Each cell can have eight plants. The 25 m disk plus clump offsets
  // fits five cells per axis, the complete patch fits fifteen.
  return [geometry,distant].map((g,i)=>{
    const mesh=new T.InstancedMesh(g,material,(i?15:5)**2*8)
    mesh.visible=false
    g.setAttribute('habit',new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count),1)
      .setUsage(T.DynamicDrawUsage))
    g.setAttribute('cover',new T.InstancedBufferAttribute(new Uint8Array(mesh.instanceMatrix.count),1,true)
      .setUsage(T.DynamicDrawUsage))
    mesh.count=0
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return mesh
  })
}

// Estimate blocked skylight once per patch using nearby crown area. Sweep
// along X in a copy to preserve instance order. The 4 m neighbourhood of
// every visible stand stays inside the 135 m site disk even at a floor snap.
function canopyCover(sites){
  const row=sites.slice().sort((a,b)=>a.x-b.x)
  let first=0
  for(const p of row){
    while(row[first].x<p.x-4)first++
    let area=0
    for(let i=first;i<row.length&&row[i].x<=p.x+4;i++){
      const q=row[i]
      if(q===p)continue
      const r2=(q.x-p.x)**2+(q.z-p.z)**2+(q.y-p.y)**2
      if(r2<16)area+=q.scale*q.scale*(1-r2/16)**2
    }
    p.cover=area/(area+1.5)
  }
}

// Anchor shifts are exactly 128 texels. Paint soft contact shadows into
// the existing floor draw so they follow the slope without floating decals.
function rootShadows(uniforms,sites,u,v){
  const map=uniforms.rootShade
  if(!map.value){
    const tile=new T.DataTexture(new Uint8Array(512*512),512,512,T.RedFormat)
    tile.minFilter=tile.magFilter=T.LinearFilter
    map.value=tile
  }
  const {data:pixels,width}=map.value.image
  const texelsPerMetre=width/250,centre=(width-1)/2
  pixels.fill(0)
  for(const {x,z,scale,angle} of sites){
    const cx=(x-u)*texelsPerMetre+centre,cy=(z-v)*texelsPerMetre+centre
    const radius=2.55*scale*texelsPerMetre,c=Math.cos(angle),s=Math.sin(angle)
    for(let j=Math.max(0,Math.ceil(cy-radius));j<=Math.min(width-1,cy+radius);j++){
      for(let i=Math.max(0,Math.ceil(cx-radius));i<=Math.min(width-1,cx+radius);i++){
        const dx=(i-cx)/radius,dz=(j-cy)/radius
        const falloff=Math.max(0,1-(dx*c-dz*s)**2-1.65*(dx*s+dz*c)**2)
        // Keep a dark core under the holdfast and a faint canopy penumbra.
        const skirt=falloff*falloff,core=skirt*skirt*skirt
        pixels[j*width+i]=Math.max(pixels[j*width+i],112*core*core+24*skirt)
      }
    }
  }
  map.value.needsUpdate=true
}

export function kelpBed(uniforms,common){
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  const sphere=new T.Sphere(),eye=new T.Vector3(),matrix=new T.Matrix4(),scale=new T.Vector3()
  let meshes=[],chart,u,v,sites=[]
  return (floor,bed,camera,seconds,eco,reduced=false)=>{
    for(const mesh of meshes){mesh.visible=false;mesh.count=0}
    if(!floor)return
    floor.material.uniforms.hasKelp.value=false
    if(eco||!bed)return
    const anchor=floor.material.uniforms.anchor.value
    if(chart!==bed||u!==anchor.x||v!==anchor.y){
      chart=bed
      u=anchor.x
      v=anchor.y
      sites=kelpSites(bed,u,-v)
      if(sites.length){
        canopyCover(sites)
        rootShadows(floor.material.uniforms,sites,u,v)
      }
    }
    if(!sites.length)return
    // Use floor-local coordinates for frustum and range checks. The camera
    // can move independently of the boat and across the snapped patch.
    floor.updateMatrixWorld()
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(floor.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    floor.worldToLocal(eye.copy(camera.position))
    for(const site of sites){
      sphere.center.set(site.x-u,site.y,site.z-v)
      sphere.radius=1.9*site.scale
      const d2=eye.distanceToSquared(sphere.center)
      if(d2>84*84||!frustum.intersectsSphere(sphere))continue
      if(!meshes.length){
        meshes=stand(uniforms,common)
        floor.add(...meshes)
      }
      const mesh=meshes[!reduced&&d2<=25*25?0:1]
      matrix.makeRotationY(site.angle).scale(scale.setScalar(site.scale))
      matrix.setPosition(site.x-u,site.y-.068*site.scale,site.z-v)
      mesh.geometry.attributes.habit.setX(mesh.count,site.form)
      mesh.geometry.attributes.cover.setX(mesh.count,site.cover)
      mesh.setMatrixAt(mesh.count++,matrix)
    }
    for(const mesh of meshes){
      if(!mesh.count)continue
      mesh.material.uniforms.reduced.value=reduced
      mesh.material.uniforms.swellTime.value=seconds%5
      for(const attr of [mesh.instanceMatrix,mesh.geometry.attributes.habit,mesh.geometry.attributes.cover]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
      floor.material.uniforms.hasKelp.value=true
      mesh.visible=true
    }
  }
}
