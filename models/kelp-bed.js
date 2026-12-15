import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import {kelpSites} from '../kelp.js'
import data from './kelp.json' with {type:'json'}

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
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:{...uniforms,swellTime:{value:0}},
    vertexShader:`
      uniform float swellTime;
      attribute vec3 fanPosition,fanNormal,spirePosition,spireNormal;
      attribute float habit;
      varying vec3 p,normalSea,albedo;
      void main(){
        mat4 basis=modelMatrix*instanceMatrix;
        vec3 root=basis[3].xyz;
        vec3 blade=position,n=normal;
        if(gl_VertexID>=${bladeStart}){
          if(habit<.333333){
            blade=2.*fanPosition;
            n=fanNormal;
          }else if(habit<.666667){
            blade=2.*spirePosition;
            n=spireNormal;
          }
        }
        float h=max(0.,blade.y-.38);
        float phase=1.25663706*swellTime-3.4*h+.88*blade.x-.49*blade.z+instanceMatrix[0].x*3.;
        blade+=h*vec3(.134*sin(phase),-.041*sin(phase),-.059*cos(phase));
        float range=distance(root,cameraPosition);
        // Lower the canopy into the sediment outside useful viewing range.
        // Compress under the keel during a grounding.
        float keelGap=length(vec3(root.x,min(0.,root.y+5.),max(0.,abs(root.z)-43.)));
        blade.y*=mix(.09,1.,smoothstep(.4,2.6,keelGap));
        // Sink the pale bases into the shelf. Keep the stalks connected.
        blade.y-=.058+1.45*smoothstep(54.,84.,range);
        p=(basis*vec4(blade,1.)).xyz;
        // A shared current gives the differently rotated plants a common lean.
        p.xz+=mat2(modelMatrix[0].xz,modelMatrix[2].xz)*vec2(.32,-.14)*h*h*length(instanceMatrix[0].xyz);
        normalSea=normalize(mat3(basis)*n);
        vec3 olive=mix(vec3(.77,1.05,.91),vec3(1.10,.94,.74),habit);
        albedo=color*(gl_VertexID<${data.ranges[0].vertices}?vec3(.26,.30,.29):olive);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying vec3 normalSea,albedo;
      void main(){
        vec3 ray=p-cameraPosition;
        float range=length(ray);
        vec3 L=normalize(vec3(lightAxis.x,.84,lightAxis.y));
        float light=.62+.84*abs(dot(normalize(normalSea),L));
        vec3 frond=albedo*vec3(.86,1.37,1.72)*light*waterTint.rgb+vec3(.013,.058,.065);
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
    g.setAttribute('habit',new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count),1)
      .setUsage(T.DynamicDrawUsage))
    mesh.count=0
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return mesh
  })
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
  const pixels=map.value.image.data
  pixels.fill(0)
  for(const {x,z,scale} of sites){
    const cx=(x-u)*512/250+255.5,cy=(z-v)*512/250+255.5
    const radius=2.9*scale
    for(let j=Math.max(0,Math.ceil(cy-radius));j<=Math.min(511,cy+radius);j++){
      for(let i=Math.max(0,Math.ceil(cx-radius));i<=Math.min(511,cx+radius);i++){
        const falloff=Math.max(0,1-((i-cx)**2+(j-cy)**2)/(radius*radius))
        pixels[j*512+i]=Math.max(pixels[j*512+i],164*falloff**3)
      }
    }
  }
  map.value.needsUpdate=true
}

export function kelpBed(uniforms,common){
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  const sphere=new T.Sphere(),eye=new T.Vector3(),matrix=new T.Matrix4(),scale=new T.Vector3()
  let meshes=[],chart,u,v,sites=[]
  return (floor,bed,camera,seconds,light)=>{
    for(const mesh of meshes){mesh.visible=false;mesh.count=0}
    if(!floor)return
    floor.material.uniforms.hasKelp.value=false
    if(light||!bed)return
    const anchor=floor.material.uniforms.anchor.value
    if(chart!==bed||u!==anchor.x||v!==anchor.y){
      chart=bed
      u=anchor.x
      v=anchor.y
      sites=kelpSites(bed,u,-v)
      if(sites.length)rootShadows(floor.material.uniforms,sites,u,v)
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
      const mesh=meshes[d2<=25*25?0:1]
      matrix.makeRotationY(site.angle).scale(scale.setScalar(site.scale))
      matrix.setPosition(site.x-u,site.y-.068*site.scale,site.z-v)
      mesh.geometry.attributes.habit.setX(mesh.count,site.form)
      mesh.setMatrixAt(mesh.count++,matrix)
    }
    for(const mesh of meshes){
      if(!mesh.count)continue
      mesh.material.uniforms.swellTime.value=seconds%5
      for(const attr of [mesh.instanceMatrix,mesh.geometry.attributes.habit]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
      floor.material.uniforms.hasKelp.value=true
      mesh.visible=true
    }
  }
}
