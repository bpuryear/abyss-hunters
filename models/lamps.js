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
function deckBounce(material,site,power){
  const anchor=new T.Vector3(...site.lamp)
  const base=site.mount?new T.Vector4(...site.mount,site.figure?2:1):new T.Vector4(0,0,0,0)
  const sweep=new T.Vector3(0,0,1)
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'|deck-bounce'
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.lampSite={value:anchor}
    shader.uniforms.deckBase={value:base}
    shader.uniforms.lampSweep={value:sweep}
    shader.uniforms.lampPower=power
    const header='varying vec4 deckSurface;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndeckSurface=vec4(position,normal.y);')
    shader.fragmentShader=header+'uniform vec3 lampSite,lampSweep;uniform vec4 deckBase;uniform float lampPower;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(lampSweep.z>0. && deckSurface.w>.95){
          if(deckBase.w>0. && abs(deckSurface.y-deckBase.y)<.09){
            vec2 p=deckSurface.xz-deckBase.xz;
            #ifdef DECK_FINISH
              // Scuffed walkway and worn paint on the three close-up decks.
              float radius=length(p);
              float line=yardLine(abs(radius-1.68),.036,pixel)*nearSpecks;
              outgoingLight=mix(outgoingLight,vec3(.57,.39,.135),line*(.025+.17*coating)*(1.-pit));
              if(deckBase.w>1.5){
                // Broken paint around the foot and a broader soft contact shadow.
                float wear=nearSpecks*(1.-pit)*(.18+.53*coating);
                vec2 stripe=abs(fract(p*1.9+.5)-.5);
                float worn=yardLine(min(stripe.x,stripe.y),.09,pixel*1.9);
                float edge=yardLine(abs(radius-1.83),.052,pixel);
                outgoingLight=mix(outgoingLight,vec3(.65,.47,.19),wear*edge*worn);
                outgoingLight*=1.-.26*nearPlates*(1.-smoothstep(1.,2.5,radius));
              }
              outgoingLight*=.28+.72*smoothstep(1.19,1.94,radius+.09*(coating-.5));
            #else
              outgoingLight*=.55+.45*smoothstep(1.71,3.43,dot(p,p));
            #endif
          }
          if(abs(deckSurface.y-lampSite.y)<.09){
            vec2 delta=deckSurface.xz-lampSite.xz;
            float r2=dot(delta,delta);
            if(r2<14.){
              float along=dot(delta,lampSweep.xy);
              float across2=max(0.,r2-along*along);
              float glow=exp(-1.45*across2-.37*(along-.72)*(along-.72));
              #ifdef DECK_FINISH
                if(deckBase.w>1.5){
                  // A rough non-slip patch and painted perimeter under the lamp.
                  vec2 d=abs(delta)-vec2(.54,.64);
                  float edge=length(max(d,0.))+min(max(d.x,d.y),0.);
                  float tread=yardLine(edge,.07,pixel);
                  outgoingLight*=1.-nearPlates*tread*(.45+.16*(flecks-.5));
                  float trim=yardLine(abs(edge-.1),.029,pixel)*nearSpecks;
                  outgoingLight=mix(outgoingLight,vec3(.67,.63,.51),trim*(.15+.38*coating)*(1.-pit));
                }
                outgoingLight*=.25+.75*smoothstep(.06,.8,r2);
              #else
                outgoingLight*=.46+.54*smoothstep(.09,.61,r2);
              #endif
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
    const parts=[lamp,'plinth',cover]
    if(site.figure)parts.push(site.figure+'_top')
    const g=mergeGeometries(parts.map(geometry))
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
    pod.position.set(a,b+.46,c)
    // Keep the four objects in one draw. The upper piece is authored
    // around its own origin, so parent it after the identity bind.
    if(site.figure){
      crest=bones[3]
      pod.add(crest)
      crest.position.y=1.05
    }
    home=a<0?1.1:-1.1
    mountFocus=[a,b+1,c]
    mesh.boundingSphere=new T.Sphere(new T.Vector3(...site.lamp),3)
    mesh.boundingSphere.union(new T.Sphere(new T.Vector3(...site.mount),crest?3.3:3))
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
  const sweep=deckBounce(hull.material,site,power)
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
    const glass='varying vec2 glassUV;\n#ifdef DECK_WEAR\nvarying vec3 enamel;\n#endif\n'
    shader.vertexShader=glass+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef DECK_WEAR
        enamel=position;
      #endif
      glassUV=vec2(position.x,(position.y-1.55)/.984808)/.32;
    `)
    shader.fragmentShader=(site.weathered?yardNoise:'')+glass+'uniform float lampPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef DECK_WEAR
        // Use rest coordinates so paint moves with each rotating part.
        vec2 uvPaint=enamel.xz+enamel.y*vec2(.57,.81);
        float grain=yardNoise(uvPaint*32.);
        float salt=yardNoise(uvPaint*4.7);
        float closePaint=1.-smoothstep(.012,.075,length(fwidth(uvPaint)));
        float foot=1.-smoothstep(.0,.38,enamel.y);
        outgoingLight*=1.-.32*foot+closePaint*(.23*(salt-.5)+.17*(grain-.5));
        outgoingLight=mix(outgoingLight,vec3(.11,.082,.053),.37*smoothstep(.81,.95,grain)*closePaint);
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
    // Optional art poses are independent. Omitting a channel restores its loop.
    const swing=Number.isFinite(pose?.lampTurn)
      ? .56*T.MathUtils.clamp(pose.lampTurn,-1,1)
      :.56*Math.sin(a)+.06*Math.sin(2*a)
    head.rotation.y=yaw+power.value*swing
    sweep.set(-Math.sin(head.rotation.y),-Math.cos(head.rotation.y),1)
    if(pod){
      const motion=a+(site.offset??0)
      const turn=Number.isFinite(pose?.turn)?T.MathUtils.clamp(pose.turn,-1,1):Math.sin(motion+1.4)
      pod.rotation.y=home+.62*turn*power.value
      if(crest){
        // Normalized art channels share the preview clock and power fade.
        // Each class has its own rhythm over the twelve-second loop.
        const lift=Number.isFinite(pose?.lift)?T.MathUtils.clamp(pose.lift,-1,1):
          Math.sin(motion*site.beats-.8)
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
