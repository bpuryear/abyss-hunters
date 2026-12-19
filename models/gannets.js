import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import {seabirdTracks} from './seabird-tracks.js'
import model from './gannet.json' with {type:'json'}

// Below 32 projected pixels keep the blade-like wings, black hands, wedge
// tail and long bill. The three wing joints coincide with the Blender pose.
function distant(){
  const vertices=[],colors=[],indices=[]
  const white=[.82,.85,.83],black=[.024,.03,.04],buff=[.94,.78,.49]
  function point(x,y,z,color){
    colors.push(...color)
    return vertices.push(x,y,z)/3-1
  }
  for(const sign of [-1,1]){
    for(const [start,end,tint] of [[0,4,white],[4,6,black]]){
      let prev
      for(const [x,y,front,aft] of [
        [.05,.01,.063,-.15],[.16,.03,.045,-.18],[.26,.046,.026,-.18],
        [.535,.058,.088,-.108],[.61,.044,.07,-.108],[.78,.019,-.01,-.13],[.923,.004,-.118,-.142]
      ].slice(start,end+1)){
        const i=point(sign*x,y,front,tint)
        point(sign*x,y-.01,aft,tint)
        if(prev!==undefined){
          const faces=[prev,i,i+1,prev,i+1,prev+1]
          indices.push(...(sign===1?faces:faces.reverse()))
        }
        prev=i
      }
    }
  }
  let prev
  for(const [z,w,h,tint] of [
    [.468,.002,.002,black],[.33,.036,.04,buff],[.2,.044,.045,white],
    [0,.089,.097,white],[-.24,.05,.044,white],[-.37,.08,.009,white],[-.45,.007,.003,white]
  ]){
    const y=-.025
    const i=point(0,y+h,z,tint)
    point(w,y,z,tint)
    point(0,y-h,z,tint)
    point(-w,y,z,tint)
    if(prev!==undefined)for(let k=0;k<4;k++){
      const l=(k+1)%4
      indices.push(prev+k,i+l,i+k,prev+k,prev+l,i+l)
    }
    prev=i
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function gannets(scene,sunPosition,waterline){
  const material=new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,uniforms:{sunPosition:{value:sunPosition},storm:{value:0}},
    vertexShader:`
      uniform vec3 sunPosition;
      uniform float storm;
      varying vec3 plumage;
      varying float coverage;
      // Distal joints turn first. Rotate normals with the same hinges.
      void bend(inout vec3 p,inout vec3 n,vec2 pivot,float angle){
        float c=cos(angle),s=sin(angle);
        mat2 turn=mat2(c,s,-s,c);
        p.xy=pivot+turn*(p.xy-pivot);
        n.xy=turn*n.xy;
      }
      void main(){
        vec3 p=position,n=normal;
        float x=abs(p.x),side=sign(p.x);
        float lift=instanceColor.x,lag=instanceColor.y;
        if(x>.09){
          if(x>.535)bend(p,n,vec2(.535*side,.05),side*(.18*lift-.33*lag));
          if(x>.26)bend(p,n,vec2(.26*side,.043),side*(.12*lift-.10*lag));
          bend(p,n,vec2(.078*side,.012),side*.38*lift);
        }
        p.y-=.016*lift;
        vec4 world=instanceMatrix*vec4(p,1.);
        vec3 N=normalize(mat3(instanceMatrix)*n);
        float direct=max(0.,dot(N,normalize(sunPosition)));
        vec3 light=mix(vec3(.20,.24,.30),vec3(.47,.53,.62),N.y*.5+.5);
        light+=vec3(.72,.59,.45)*direct*(1.-storm);
        float haze=smoothstep(26.,230.,distance(cameraPosition,world.xyz));
        plumage=mix(color*light,vec3(.56,.54,.52),.35*haze)*(1.-.44*storm);
        coverage=instanceColor.z;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying float coverage;
      varying vec3 plumage;
      void main(){
        if(coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
        gl_FragColor=vec4(plumage,1.);
        #include <colorspace_fragment>
      }`
  })
  const meshes=[unpack(model,gunzipSync(decode(model.data)).buffer),distant()].map(g=>{
    const mesh=new T.InstancedMesh(g,material,48)
    mesh.name='Northern gannets'
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.visible=false
    mesh.count=0
    scene.add(mesh)
    return mesh
  })
  const pose=new T.Object3D(),params=new T.Color(),clip=new T.Matrix4(),frustum=new T.Frustum()
  const sphere=new T.Sphere(pose.position,1.1)
  function hide(){
    for(const mesh of meshes){mesh.visible=false;mesh.count=0}
  }
  function update(x,y,heading,water,camera,t,height,storm,bed){
    hide()
    const eye=camera.position
    const fade=T.MathUtils.smoothstep
    const air=fade(eye.y-water,0,1.5)*(1-fade(eye.y-water,80,150))
    if(!air)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const c=Math.cos(heading),s=Math.sin(heading)
    const east=x+c*eye.x-s*eye.z,north=y-s*eye.x-c*eye.z
    const focal=.5*height*camera.projectionMatrix.elements[5]
    material.uniforms.storm.value=storm
    seabirdTracks(east,north,t,(dx,dy,alt,yaw,pitch,roll,scale,phase,power)=>{
      pose.position.set(eye.x+c*dx-s*dy,water+alt,eye.z-s*dx-c*dy)
      if(!frustum.intersectsSphere(sphere))return
      const dist=eye.distanceTo(pose.position)
      const floor=bed?.elevation(east+dx,north+dy)??0
      let coverage=air*fade(dist,2,5)*(1-fade(dist,158,225))*fade(alt-floor,3,12)
      // Screen out the superstructures already visible in the water pass.
      // Never use undisplayed traffic to change a flock.
      for(let i=0;i<waterline?.hullCount.value;i++){
        const hull=waterline.hulls.value[i]
        const x=pose.position.x-hull.x,z=pose.position.z-hull.y
        const c=Math.cos(hull.z),s=Math.sin(hull.z)
        const end=Math.max(0,Math.abs(x*s+z*c)-hull.w)
        const side=Math.abs(x*c-z*s)-waterline.wakeProfile.value[i].x
        coverage*=fade(Math.max(end,side),2,20)
      }
      if(!coverage)return
      const mesh=meshes[Number(1.85*scale*focal<32*dist)]
      if(mesh.count>=mesh.instanceMatrix.count)return
      pose.rotation.set(-pitch,Math.PI+heading-yaw,roll,'YXZ')
      pose.scale.setScalar(scale)
      pose.updateMatrix()
      mesh.setMatrixAt(mesh.count,pose.matrix)
      mesh.setColorAt(mesh.count++,params.setRGB(power*Math.sin(phase),power*Math.cos(phase),coverage))
    })
    for(const mesh of meshes)if(mesh.count){
      mesh.visible=true
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
  }
  update.hide=hide
  return update
}
