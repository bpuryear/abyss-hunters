import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import anchors from './anchors.json' with {type:'json'}
import outfit from './outfit.json' with {type:'json'}

// One translucent draw for the shaft and lens bloom. The strip rotates about
// the optical axis to face the camera. It neither casts light nor queries the
// scene. Depth testing hides it behind the ship.
function shaft(){
  const points=[],faces=[]
  function strip(n,mode){
    const first=points.length/3
    for(let i=0;i<=n;i++){
      for(const k of [-1,1])points.push(k,i/n,mode)
      const j=first+2*i
      if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  strip(16,0)
  strip(1,1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(faces)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,-3,-19),21)
  const m=new T.ShaderMaterial({
    uniforms:{lampPower:{value:1}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 param;
      varying float strength;
      void main(){
        param=position;
        vec3 axis=mat3(modelViewMatrix)*vec3(0.,-.173648,-.984808);
        vec3 eye=(modelViewMatrix*vec4(0.,1.55,-.66,1.)).xyz;
        float head=dot(normalize(-eye),normalize(axis));
        float away=isOrthographic?1.:1.-smoothstep(170.,410.,length(eye));
        if(position.z<.5){
          vec3 right=cross(axis,normalize(-eye));
          float size=length(right);
          eye+=axis*(position.y*37.)+right/max(size,.001)*position.x*(.34+2.4*position.y);
          strength=away*smoothstep(.015,.16,size);
        }else{
          eye.z+=.42;
          eye.xy+=vec2(position.x,position.y*2.-1.)*1.18;
          strength=away*smoothstep(.02,.65,head)*(.65+pow(max(head,0.),8.));
        }
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying vec3 param;
      varying float strength;
      uniform float lampPower;
      void main(){
        float w;
        if(param.z<.5){
          float u=param.y;
          w=(1.-smoothstep(.32,1.,abs(param.x)))*(.28+.42*exp(-u*22.))*pow(max(0.,1.-u),2.);
        }else{
          vec2 d=vec2(param.x,param.y*2.-1.);
          w=.32*exp(-dot(d,d)*5.5)+1.18*exp(-dot(d,d)*28.);
        }
        // Preserve a short warm core in side views where the lens is hidden.
        float core=(1.-smoothstep(0.,.22,param.y))*(1.-param.z);
        float level=mix(lampPower,sqrt(lampPower),core);
        vec3 tint=mix(vec3(1.,.68,.36),vec3(1.,.895,.68),lampPower);
        gl_FragColor=vec4(tint,w*strength*level);
      }`
  })
  return new T.Mesh(g,m)
}

// Local warm bounce on the deck under the head. The surface test clips the
// glow at the rail. No light, depth pass or geometry is added to the scene.
function deckBounce(material,site,power){
  const anchor=new T.Vector3(...site.lamp)
  const sweep=new T.Vector3(0,0,1)
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'|deck-bounce'
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.lampSite={value:anchor}
    shader.uniforms.lampSweep={value:sweep}
    shader.uniforms.lampPower=power
    const header='varying vec4 deckSurface;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndeckSurface=vec4(position,normal.y);')
    shader.fragmentShader=header+'uniform vec3 lampSite,lampSweep;uniform float lampPower;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(lampSweep.z>0. && deckSurface.w>.95 && abs(deckSurface.y-lampSite.y)<.09){
          vec2 delta=deckSurface.xz-lampSite.xz;
          float r2=dot(delta,delta);
          if(r2<14.){
            float along=dot(delta,lampSweep.xy);
            vec2 spot=delta-lampSweep.xy*1.26;
            float glow=1.-smoothstep(.04,2.95,dot(spot,spot)-.48*(along-1.26)*(along-1.26));
            outgoingLight*=.5+.5*smoothstep(.05,.51,r2);
            outgoingLight+=vec3(.146,.09,.043)*lampPower*glow*glow*smoothstep(.12,.97,along);
          }
        }
        #include <opaque_fragment>
      `)
  }
  return sweep
}

export function installLamps(root,id,hull=root){
  const site=anchors[id]
  if(!site)return null
  const group=new T.Group()
  group.name='Deck lighting'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
  function geometry(key){
    const asset=outfit[key]
    return unpack(asset,gunzipSync(decode(asset.data)).buffer)
  }
  const lamp=site.lightMesh??'lamp'
  const cover=site.coverMesh??'pod'
  let head,pod,home,mountFocus
  if(site.mount){
    // The fittings share one opaque draw. Each part has a rigid pivot.
    const parts=[lamp,'plinth',cover]
    const g=mergeGeometries(parts.map(geometry))
    const mesh=new T.SkinnedMesh(g,material)
    const indices=new Uint8Array(g.attributes.position.count*4)
    const weights=new Uint8Array(indices.length)
    let at=0
    const bones=parts.map((key,i)=>{
      const bone=new T.Bone()
      bone.name=['lamp','plinth','pod'][i]
      for(let j=0;j<outfit[key].vertices;j++,at+=4){
        indices[at]=i
        weights[at]=255
      }
      mesh.add(bone)
      return bone
    })
    g.setAttribute('skinIndex',new T.Uint8BufferAttribute(indices,4))
    g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true))
    const skeleton=new T.Skeleton(bones)
    mesh.bind(skeleton)
    g.addEventListener('dispose',()=>skeleton.dispose())
    const [a,b,c]=site.mount
    head=bones[0]
    bones[1].position.fromArray(site.mount)
    pod=bones[2]
    pod.position.set(a,b+.46,c)
    home=a<0?1.1:-1.1
    mountFocus=[a,b+1,c]
    mesh.boundingSphere=new T.Sphere(new T.Vector3(...site.lamp),3)
    mesh.boundingSphere.union(new T.Sphere(new T.Vector3(...site.mount),3))
    mesh.userData.fitting=true
    group.add(mesh)
  }else{
    head=new T.Mesh(geometry(lamp),material)
    head.name='lamp'
    head.userData.fitting=true
    group.add(head)
  }
  head.position.fromArray(site.lamp)
  const beam=shaft()
  beam.userData.fitting=true
  // Share the same dimmer across the glass, bloom and shaft. Keep a
  // blue-black reflection in unlit glass instead of a white painted disc.
  const power=beam.material.uniforms.lampPower
  const sweep=deckBounce(hull.material,site,power)
  function setDamage(loss){
    power.value=loss===2 ? 0 : loss===1 ? .24 : 1
    beam.visible=power.value>0
  }
  material.onBeforeCompile=shader=>{
    shader.uniforms.lampPower=power
    shader.fragmentShader='uniform float lampPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(vColor.r>.96 && vColor.g>.78 && vColor.b<.64){
        vec3 glass=outgoingLight*vec3(.034,.083,.16);
        outgoingLight=mix(glass,outgoingLight+vec3(2.8,2.28,1.42),lampPower);
      }
      #include <opaque_fragment>
    `)
  }
  head.add(beam)
  const [x,y,z]=site.lamp
  const phase=(Math.abs(x)*.61+z*.13)%(Math.PI*2)
  const yaw=x<0?Math.PI/2:-Math.PI/2
  function sample(t,pose){
    if(!group.visible)return
    const a=phase+Math.PI*(t%12)/6
    head.rotation.y=yaw+power.value*(.56*Math.sin(a)+.06*Math.sin(2*a))
    sweep.set(-Math.sin(head.rotation.y),-Math.cos(head.rotation.y),1)
    if(pod){
      const turn=Number.isFinite(pose?.turn)?T.MathUtils.clamp(pose.turn,-1,1):Math.sin(a+1.4)
      pod.rotation.y=home+.62*turn*power.value
    }
  }
  sample(0)
  root.add(group)
  return {focus:[x,y+1.55,z],mountFocus,sample,setDamage,detail(near){group.visible=near;sweep.z=near?1:0},group}
}
