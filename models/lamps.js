import * as T from 'three'
import {yardNoise} from '../weathering.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import anchors from './anchors.json' with {type:'json'}
import figures from './deck-pair.json' with {type:'json'}
import outfit from './outfit.json' with {type:'json'}

// One translucent draw for the shaft and lens bloom. The strip rotates about
// the optical axis to face the camera. It neither casts light nor queries the
// scene. Depth testing hides it behind the ship.
function shaft(soft){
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
    uniforms:{lampPower:{value:1},intensity:{value:soft ? .64 : 1}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 param;
      varying float strength;
      void main(){
        param=position;
        vec3 axis=mat3(modelViewMatrix)*vec3(0.,-.173648,-.984808);
        vec3 eye=(modelViewMatrix*vec4(0.,1.55,-.64,1.)).xyz;
        vec3 view=isOrthographic?vec3(0.,0.,1.):normalize(-eye);
        float head=dot(view,normalize(axis));
        float away=isOrthographic?1.:1.-smoothstep(170.,410.,length(eye));
        if(position.z<.5){
          vec3 right=cross(axis,view);
          float size=length(right);
          eye+=axis*(.02+position.y*37.)+right/max(size,.001)*position.x*(.38+3.1*position.y);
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
      uniform float lampPower,intensity;
      void main(){
        float w;
        if(param.z<.5){
          float u=param.y;
          float x2=param.x*param.x;
          float halo=.22*exp(-3.9*x2);
          float centre=(.17+.35*exp(-u*19.))*exp(-11.*x2);
          w=(halo+centre)*(1.-u)*(1.-u);
        }else{
          vec2 d=vec2(param.x,param.y*2.-1.);
          w=.21*exp(-dot(d,d)*5.5)+.48*exp(-dot(d,d)*36.);
        }
        // Preserve a short warm core in side views where the lens is hidden.
        float core=(1.-smoothstep(0.,.22,param.y))*(1.-param.z);
        float level=mix(lampPower,sqrt(lampPower),core);
        vec3 tint=mix(vec3(1.,.68,.36),vec3(1.,.895,.68),lampPower);
        tint=mix(tint,vec3(.76,.84,1.),(1.-param.z)*smoothstep(.02,.62,param.y));
        gl_FragColor=vec4(tint,w*strength*level*intensity);
      }`
  })
  return new T.Mesh(g,m)
}

// Local warm bounce on the deck under the head. The surface test clips the
// glow at the rail. No light, depth pass or geometry is added to the scene.
function deckBounce(material,site,power,facing){
  const anchor=new T.Vector3(...site.lamp)
  const scale=(site.mountScale??1)*(site.baseMesh==='light_plinth' ? .82/1.38 : 1)
  const base=site.mount?new T.Vector4(...site.mount,scale):new T.Vector4(0,0,0,0)
  // Half extents and corner cut of the fixed foot in wave3/arcade.py.
  // Share the hull program across rectangular cabinets and round plinths.
  const cabinet=site.baseMesh==='locker'?new T.Vector3(.92,.72,.067):new T.Vector3()
  const sweep=new T.Vector3(0,0,1)
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'|deck-bounce'
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.lampSite={value:anchor}
    shader.uniforms.deckBase={value:base}
    shader.uniforms.deckCabinet={value:cabinet}
    shader.uniforms.deckFacing={value:facing}
    shader.uniforms.lampSweep={value:sweep}
    shader.uniforms.lampPower=power
    const header='varying vec4 deckSurface;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndeckSurface=vec4(position,normal.y);')
    shader.fragmentShader=yardNoise+header+'uniform vec2 deckFacing;uniform vec3 lampSite,lampSweep,deckCabinet;uniform vec4 deckBase;uniform float lampPower;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        // Compute the footprint before branching. Fade subpixel markings in
        // both the unweathered glTF viewer and the game's painted hull.
        float footprint=max(length(dFdx(deckSurface.xz)),length(dFdy(deckSurface.xz)));
        float fine=1.-smoothstep(.013,.069,footprint);
        #if !defined(ABYSS_GALLERY) && !defined(DECK_FINISH)
          // The neutral studio has flat, clean decks. Keep the finish subtle.
          fine*=.49;
        #endif
        if(lampSweep.z>0. && deckSurface.w>.95){
          if(deckBase.w>0. && abs(deckSurface.y-deckBase.y)<.09){
            vec2 p=(deckSurface.xz-deckBase.xz)/deckBase.w;
            float radius=length(p);
            if(radius<2.85){
              // Soft occlusion under the moving overhang. The scuffs stay
              // fixed to the deck when the fitting turns or loses power.
              float reach=dot(p,deckFacing);
              float under=dot(p,p)-.42*reach*reach;
              float wear=radius-1.42;
              float contact;
              if(deckCabinet.x>0.){
                // The fixed, chamfered cabinet stays aligned with the deck.
                // Follow the foot closely, then soften under the wider sill.
                vec2 q=abs(p)-deckCabinet.xy;
                float gap=max(max(q.x,q.y),.707107*(q.x+q.y+deckCabinet.z));
                contact=.27+.73*smoothstep(-.025,.24,gap);
                outgoingLight*=.84+.16*smoothstep(.4,3.35,under);
                wear=(gap-.095)*2.;
              }else{
                outgoingLight*=1.-.31*(1.-smoothstep(1.,4.6,under));
                contact=.31+.69*smoothstep(1.31,1.72,radius);
              }
              if(fine>0.){
                float grain=yardNoise(deckSurface.xz*32.);
                float mottles=yardNoise(deckSurface.xz*4.);
                float grit=.56*grain+.44*mottles;
                // Local paint loss follows the footprint and deck grain.
                // Break up the edge so it never reads as a luminous ring.
                float edge=abs(wear)+.23*(mottles-.5);
                float track=1.-smoothstep(.03,.48,edge);
                outgoingLight*=1.-fine*track*(.095+.17*(.5-grain));
                float flakes=(1.-smoothstep(.01,.14,edge))*smoothstep(.59,.78,grit);
                outgoingLight=mix(outgoingLight,vec3(.205,.165,.13),fine*flakes*.29);
              }
              outgoingLight*=contact;
            }
          }
          if(abs(deckSurface.y-lampSite.y)<.09){
            vec2 delta=deckSurface.xz-lampSite.xz;
            float r2=dot(delta,delta);
            if(r2<14.){
              float along=dot(delta,lampSweep.xy);
              float across2=max(0.,r2-along*along);
              float glow=exp(-1.45*across2-.37*(along-.72)*(along-.72));
              // In the flat studio lighting tiny painted corners read as
              // isolated pixels. Leave just the soft shadow in that view.
              #if defined(ABYSS_GALLERY) || defined(DECK_FINISH)
                if(r2<1.65 && fine>0.){
                  // Anti-slip mat and weathered corner strokes. The receiver
                  // itself clips this patch at the platform edge.
                  vec2 q=abs(delta);
                  vec2 d=q-vec2(.42,.51);
                  float edge=length(max(d,0.))+min(max(d.x,d.y),0.);
                  float grain=yardNoise(deckSurface.xz*36.);
                  float mat=1.-smoothstep(.09,.14,edge);
                  float grooves=abs(fract((q.x+q.y)*13.)-.5);
                  float tread=(1.-smoothstep(.005,.024,footprint))*smoothstep(.27,.43,grooves);
                  outgoingLight*=1.-fine*mat*(.2+.12*tread+.24*(.5-grain));
                  float trim=1.-smoothstep(.012,.032+footprint,abs(edge-.075));
                  float dash=smoothstep(.17,.24,min(q.x,q.y))*smoothstep(.22,.64,grain);
                  outgoingLight=mix(outgoingLight,vec3(.56,.39,.13),trim*fine*dash*grain);
                }
              #endif
              outgoingLight*=.22+.78*smoothstep(.055,.54,r2);
              outgoingLight+=vec3(.12,.078,.04)*lampPower*glow*smoothstep(-.22,.68,along);
            }
          }
        }
        #include <opaque_fragment>
      `)
  }
  return sweep
}

export function installLamps(root,id,hull=root,site=anchors[id]){
  if(!site)return null
  const group=new T.Group()
  group.name='Deck lighting'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
  function geometry(key){
    const asset=outfit[key]??figures[key]
    return unpack(asset,gunzipSync(decode(asset.data)).buffer)
  }
  const lamp=site.lightMesh??'lamp'
  const cover=site.figure??site.coverMesh??'pod'
  let head,pod,crest,home,mountFocus
  if(site.mount){
    // The fittings share one opaque draw. Each part has a rigid pivot.
    const parts=[lamp,site.baseMesh??'plinth',cover]
    if(site.figure)parts.push(site.figure+'_top')
    const size=site.mountScale??1
    const g=mergeGeometries(parts.map((key,i)=>{
      const part=geometry(key)
      return i&&size!==1?part.scale(size,size,size):part
    }))
    const mesh=new T.SkinnedMesh(g,material)
    const indices=new Uint8Array(g.attributes.position.count*4)
    const weights=new Uint8Array(indices.length)
    let at=0
    const bones=parts.map((key,i)=>{
      const bone=new T.Bone()
      bone.name=['lamp','plinth','pod','crest'][i]
      for(let j=0;j<(outfit[key]??figures[key]).vertices;j++,at+=4){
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
    pod.position.set(a,b+.46*size,c)
    // Keep the four objects in one draw. The upper piece is authored
    // around its own origin, so parent it after the identity bind.
    if(site.figure){
      crest=bones[3]
      pod.add(crest)
      crest.position.y=1.05*size
    }
    home=site.mountYaw??(a<0?1.1:-1.1)
    mountFocus=[a,b+size,c]
    mesh.boundingSphere=new T.Sphere(new T.Vector3(...site.lamp),3)
    mesh.boundingSphere.union(new T.Sphere(new T.Vector3(...site.mount),(crest?3.3:3)*size))
    mesh.userData.fitting=true
    group.add(mesh)
  }else{
    head=new T.Mesh(geometry(lamp),material)
    head.name='lamp'
    head.userData.fitting=true
    group.add(head)
  }
  head.position.fromArray(site.lamp)
  const beam=shaft(!!crest)
  beam.userData.fitting=true
  // Share the same dimmer across the glass, bloom and shaft. Keep a
  // blue-black reflection in unlit glass instead of a white painted disc.
  const power=beam.material.uniforms.lampPower
  const facing=new T.Vector2()
  const sweep=deckBounce(hull.material,site,power,facing)
  function setDamage(loss){
    power.value=loss===2 ? 0 : loss===1 ? .24 : 1
    beam.visible=power.value>0
  }
  if(crest)material.defines={...material.defines,DECK_PAIR:1}
  if(site.weathered)material.defines={...material.defines,DECK_WEAR:1}
  material.onBeforeCompile=shader=>{
    shader.uniforms.lampPower=power
    // All four designs share a 32 cm glass radius. Use the rest position
    // before skinning so the glass follows both standalone and rigged heads.
    const glass='varying vec2 glassUV;\n#ifdef DECK_WEAR\nvarying vec4 enamel;\n#endif\n'
    shader.vertexShader=glass+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef DECK_WEAR
        // Restore height above the deck before measuring dirt at the feet.
        // Keep the texture in the rest pose through both rotations.
        enamel=vec4(position,abs(normal.y));
        #ifdef USE_SKINNING
          if(skinIndex.x>1.5)enamel.y+=.46;
          if(skinIndex.x>2.5)enamel.y+=1.05;
        #endif
      #endif
      glassUV=vec2(position.x,(position.y-1.55)/.984808)/.32;
    `)
    shader.fragmentShader=(site.weathered?yardNoise:'')+glass+'uniform float lampPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef DECK_WEAR
        float paintPixel=max(length(dFdx(enamel.xyz)),length(dFdy(enamel.xyz)));
      #endif
      if(vColor.r>.96 && vColor.g>.78 && vColor.b<.64){
        float r2=dot(glassUV,glassUV);
        float rim=1.-smoothstep(.61,.99,r2);
        float band=glassUV.y+.34*glassUV.x-.33;
        vec3 reflected=vec3(.085,.17,.25)*exp(-14.*band*band);
        vec3 glass=(outgoingLight*vec3(.034,.083,.16)+reflected)*rim;
        vec3 bulb=vec3(2.6,2.22,1.72)*exp(-3.6*r2);
        vec3 reflector=vec3(.92,.53,.19)*rim;
        #ifdef DECK_PAIR
          // Keep the bright centre but retain a bronze rim and reflector grooves.
          float rings=.78+.19*cos(r2*38.);
          outgoingLight=glass+(bulb*.59+reflector*rings)*lampPower;
        #else
          outgoingLight=glass+(bulb+reflector)*lampPower;
        #endif
      #ifdef DECK_WEAR
      }else{
        vec2 uvPaint=enamel.xz+enamel.y*vec2(.57,.81);
        float grain=yardNoise(uvPaint*32.);
        float salt=yardNoise(uvPaint*4.7);
        float closePaint=1.-smoothstep(.012,.055,paintPixel);
        float foot=1.-smoothstep(.04,.49,enamel.y);
        // Fine dark joints on upright faces, with oxide collecting below.
        float side=1.-smoothstep(.4,.86,enamel.w);
        float joint=min(abs(enamel.y-.105),abs(enamel.y-.46));
        float seam=side*(1.-smoothstep(.005,.014+paintPixel*.5,joint));
        float runs=yardNoise(enamel.xz*17.+enamel.y*vec2(.8,1.4));
        float oxide=foot*smoothstep(.48,.85,runs*.7+grain*.3);
        float chips=smoothstep(.72,.91,grain+.21*(salt-.5));
        outgoingLight*=1.-.44*foot+closePaint*(.23*(salt-.5)+.17*(grain-.5)-.39*seam);
        outgoingLight=mix(outgoingLight,vec3(.103,.057,.031),closePaint*(.38*oxide+.32*chips));
        // The same patches deepen as the existing condition changes.
        float stain=smoothstep(.48,.85,salt+.28*(runs-.5)+.16*(grain-.5)*closePaint);
        // Keep sky-facing paint legible. Concentrate darker marks on
        // the lower sides when the condition reaches its last stage.
        float wear=(1.-lampPower)*(1.-lampPower);
        outgoingLight*=1.-wear*(.08+.41*stain)*(.34+.66*max(side,foot));
      #endif
      }
      #include <opaque_fragment>
    `)
  }
  head.add(beam)
  const [x,y,z]=site.lamp
  const phase=(Math.abs(x)*.61+z*.13)%(Math.PI*2)
  const yaw=x<0?Math.PI/2:-Math.PI/2
  // Art input in the same local coordinates as the Blender deck anchors.
  // Return to the normal loop if a cue disappears or has no bearing.
  function bearing(point,origin,neutral){
    const dx=point.x-origin[0],dz=point.z-origin[2]
    if(Math.hypot(dx,dz)<1e-6)return
    const delta=Math.atan2(-dx,-dz)-neutral
    const wrapped=Math.atan2(Math.sin(delta),Math.cos(delta))
    // Ease back to neutral behind the rig. A hard wrap here would
    // jump from one travel stop to the other on a pass behind the ship.
    const angle=Math.abs(wrapped)
    return angle<Math.PI/2?wrapped:Math.sign(wrapped)*(Math.PI-angle)
  }
  function sample(t,pose){
    if(!group.visible)return
    const a=phase+Math.PI*(t%12)/6
    const point=pose?.track
    const valid=Number.isFinite(point?.x)&&Number.isFinite(point.y)&&Number.isFinite(point.z)
    const lampAngle=valid?bearing(point,site.lamp,yaw):undefined
    // Explicit channels override tracking. With neither, use the art loop.
    const swing=Number.isFinite(pose?.lampTurn)
      ? .56*T.MathUtils.clamp(pose.lampTurn,-1,1)
      :lampAngle===undefined ? .56*Math.sin(a)+.06*Math.sin(2*a)
      :T.MathUtils.clamp(lampAngle,-.56,.56)
    head.rotation.y=yaw+power.value*swing
    sweep.set(-Math.sin(head.rotation.y),-Math.cos(head.rotation.y),1)
    if(pod){
      const motion=a+(site.offset??0)
      const angle=valid?bearing(point,site.mount,home):undefined
      const turn=Number.isFinite(pose?.turn)?T.MathUtils.clamp(pose.turn,-1,1)
        :angle===undefined?Math.sin(motion+1.4):T.MathUtils.clamp(angle/.62,-1,1)
      pod.rotation.y=home+.62*turn*power.value
      facing.set(-Math.sin(pod.rotation.y),-Math.cos(pod.rotation.y))
      if(crest){
        // Normalized art channels share the preview clock and power fade.
        // Each class has its own rhythm over the twelve-second loop.
        let lift
        if(Number.isFinite(pose?.lift))lift=T.MathUtils.clamp(pose.lift,-1,1)
        else if(angle===undefined)lift=Math.sin(motion*site.beats-.8)
        else{
          const pitch=Math.atan2(point.y-pod.position.y-crest.position.y,
            Math.hypot(point.x-pod.position.x,point.z-pod.position.z))
          lift=T.MathUtils.clamp((pitch-.155)/.165,-1,1)
        }
        crest.rotation.x=.015+(.14+.165*lift)*power.value
      }
    }
  }
  sample(0)
  root.add(group)
  return {focus:[x,y+1.55,z],mountFocus,sample,setDamage,detail(near){group.visible=near;sweep.z=near?1:0},group}
}

// The scheduled exteriors and the optional fleet share the same lifecycle.
// Keep the nested fitting draws out of hull paint and geometry accounting.
export function fitDeckLights(root,id,site){
  const hull=root.children[0]
  const lamps=installLamps(hull,id,hull,site)
  if(lamps){
    root.userData.setDeckDamage=lamps.setDamage
    hull.geometry.addEventListener('dispose',()=>lamps.group.traverse(o=>{
      if(o.isMesh){o.geometry.dispose();o.material.dispose()}
    }))
  }
  return lamps
}
