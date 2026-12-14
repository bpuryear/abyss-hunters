import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Work in metres, relative to own ship. Batching static fittings keeps draw calls low.
function vessel(ship = false) {
  const root = new T.Group(), batches = new Map()
  function part(g, color, x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    if(!batches.has(color)) batches.set(color,[])
    batches.get(color).push(g)
  }
  const box=(c,w,h,l,...p)=>part(new T.BoxGeometry(w,h,l),c,...p)
  const rod=(c,r,h,...p)=>part(new T.CylinderGeometry(r,r,h,12),c,...p)
  const dark=0x20282c, grey=0x41494b, black=0x101820, white=0xc3cacc
  if(ship){
    box(0x82362c,16,6,100,0,0,0)
    box(grey,16,5,101,0,5,0)
    box(white,14,8,16,0,11,32)
    box(white,17,3,10,0,16,28)
    box(black,17.1,1,10.1,0,16,28)
    box(dark,5,8,4,0,17,38)
    rod(white,.28,16,0,19,30)
    for(let i=-4;i<=1;i++) for(let j=-2;j<=2;j++)
      box([0x892e22,0x375c69,0x985830][(i+j+6)%3],2.8,5,9,j*3,10,i*10)
  } else {
    const profile=[[-52,0],[-51.7,1.9],[-51,3.1],[-50,4.1],[-49,4.65],[-47,5.3],[-44,5.75],[-38,6],[-25,6.1],[12,6.1],[21,5.95],[28,5.55],[34,4.88],[39,3.84],[46,1.8],[50,1],[53,.6],[54,0]]
    const points=profile.map(([z,r])=>new T.Vector2(r,z))
    part(new T.LatheGeometry(points,80),dark,0,0,0,Math.PI/2)
    for(const [z,r] of profile.slice(5,-3))
      part(new T.TorusGeometry(r,.032,5,80),black,0,0,z)
    box(grey,3.6,.78,55,0,5.84,-8)
    for(let i=0;i<40;i++)for(const s of [-1,1])
      box(black,.13,.26,.66,s*2.54,5.5,-29+i*1.18,0,0,-s*.43)
    for(const z of [-28,-23,4,17]) {
      rod(black,1,.18,0,6.23,z)
      rod(grey,.83,.22,0,6.23,z)
    }
    // Faired sail, bridge windows and retractable fittings.
    for(const [y,h,w,l,c] of [[6.3,1,2,7,dark],[10,8,1.65,6.5,dark],[14,.25,1.7,6.5,grey]]){
      part(new T.CylinderGeometry(.94,1,h,44).scale(w,1,l),c,0,y,-13)
    }
    for(let j=-3;j<=3;j++) box(black,.29,.52,.26,j*.32,13.4,-19.21+j*j*.15)
    for(const [z,h,r] of [[-15,3,.22],[-13,4,.12],[-12,2,.29],[-10,4.5,.065]]){
      rod(black,r,h,0,14+h/2,z)
      rod(grey,r*1.17,.4,0,14+h,z)
    }
    for(const s of [-1,1]){
      box(dark,7,.46,3,s*4,10.55,-13,0,-s*.12)
      box(grey,7,.14,.23,s*4,10.56,-14.5,0,-s*.12)
      box(dark,7,.52,4,s*5,0,40,0,-s*.26)
      box(dark,.62,7,4,0,s*5,40,s*.26)
      for(let j=0;j<8;j++)box(white,.045,.13,j%2?.27:.48,s*5.77,1.45+j*.31,-35,0,0,-s*.47)
    }
    rod(black,.55,2,0,0,54,Math.PI/2)
  }
  batches.forEach((geos,color)=>{
    root.add(new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,roughness:.52})))
  })
  return root
}

const common = `
uniform float t, storm, speed, water, sink;
varying vec3 p;
uniform sampler2D noiseField;
float n(vec2 v){
 vec2 a=floor(v), f=fract(v); f=f*f*(3.-2.*f);
 return texture2D(noiseField,(a+f+.5)/512.).r;
}
float fb(vec2 v){
 // Rotate successive octaves to avoid coherent horizontal bands.
 mat2 turn=mat2(.8,.6,-.6,.8);
 float a=.54*n(v);
 v=turn*v*2.1;
 a+=.27*n(v);
 v=turn*v*2.09;
 return a+.13*n(v)+.06*n(turn*v*2.07);
}
vec3 deep(vec3 d){
 float glow=pow(max(0.,dot(d,normalize(vec3(-.70,.55,.54)))),5.);
 float rays=fb(vec2((d.x-.36*d.y)*15.+t*.18,d.z*2.+d.y));
 return mix(vec3(.006,.038,.073),vec3(.066,.45,.53),smoothstep(-.55,.65,d.y)*.77+glow*(.22+.85*rays))*sink;
}
vec3 sky(vec3 d){
 vec3 sun=normalize(vec3(-.55,.16,-.9));
 float s=max(0.,dot(d,sun));
 vec2 uv=d.xz/(abs(d.y)+.03);
 float cloud=fb(uv*.7+vec2(t*.01,0));
 vec3 c=mix(vec3(.98,.78,.65),vec3(.17,.34,.46),smoothstep(.0,.65,d.y));
 c=mix(c,vec3(.26,.35,.43),smoothstep(.31,.82,cloud+storm*.17)*smoothstep(0.,.21,d.y));
 return c*(1.-.47*storm)+vec3(1.,.58,.25)*(pow(s,24.)*.5+pow(s,2800.)*2.)*(1.-storm);
}
`
const swell = `
vec3 wave(vec2 v,vec2 k,float a,float w){
 float phase=dot(v,k)+w*t;
 return a*vec3(sin(phase),k*cos(phase));
}
vec3 sea(vec2 v){
 return (1.+storm*2.)*(wave(v,vec2(.17,.07),.65,1.26)+wave(v,vec2(-.07,.28),.35,1.64)
 +wave(v,vec2(.55,.21),.17,2.42)+wave(v,vec2(-.54,.62),.11,2.88)+wave(v,vec2(.67,-1.3),.06,3.7));
}`
// Away from the waterline, a ray/water intersection avoids drawing a displaced
// grid edge-on. Refine once against actual wave height. Retain displaced geometry
// for surface silhouettes and close crossings.
const surface = common+swell+`
void main(){
 vec3 d=normalize(p-cameraPosition);
 vec3 pos=p;
 #ifdef DEEP_VIEW
   vec3 haze=deep(d);
   float dy=water-cameraPosition.y;
   if(d.y<=dy/600.){gl_FragColor=vec4(haze,1.);return;}
   vec3 plane=cameraPosition+d*(dy/d.y);
   pos=cameraPosition+d*((dy+sea(plane.xz).x)/d.y);
 #endif
 vec2 uv=pos.xz;
 vec3 h=sea(uv);
 float detail=fb(uv*1.8+t*.48);
 float farWater=smoothstep(65.,270.,distance(pos,cameraPosition));
 vec2 slope=h.yz+vec2(detail-.5,fb(uv*2.5-t*.47)-.5)*(.68-.5*farWater);
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
 vec3 r=reflect(d,N);
 float f=pow(1.-abs(dot(N,d)),4.);
 vec3 c;
 if(cameraPosition.y<water){
   c=deep(d)*(.72+.65*detail)+vec3(.12,.28,.3)*sink*pow(max(0.,dot(r,normalize(vec3(-.4,-.65,-.65)))),6.);
   c=mix(deep(d),c,exp(-distance(pos,cameraPosition)*.009));
 }else{
   c=mix(vec3(.017,.094,.126)+vec3(.02,.045,.054)*h.x,sky(r),.15+.72*f);
   float wake=abs(abs(uv.x)-(5.+max(0.,uv.y+32.)*.089));
   float foam=(1.-smoothstep(0.,6.,wake))*smoothstep(-55.,-40.,uv.y)*(1.-smoothstep(40.,210.,uv.y))*min(speed*.13,1.)*(1.-smoothstep(4.,13.,water));
   c=mix(c,vec3(.86,.92,.92),smoothstep(.74,1.3,detail+foam*.8+max(0.,h.x-.45)*.32));
   float sun=max(0.,dot(d.xz,normalize(vec3(-.55,.16,-.9)).xz));
   vec3 horizon=vec3(.98,.78,.65)*(1.-.47*storm)+vec3(1.,.58,.25)*.5*pow(sun,24.)*(1.-storm);
   // A distant pixel spans many facets. Fade to their average before haze.
   c=mix(c,vec3(.16,.22,.26)+.14*horizon,farWater*.72);
   c=mix(c,horizon,smoothstep(145.,580.,distance(cameraPosition,pos)));
 }
 gl_FragColor=vec4(c,1.);
}`
export function createOcean(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.25,6000)
 const uniforms=Object.fromEntries(['water','speed','storm','t','sink'].map(key=>[key,{value:0}]))
 // One reusable noise field. Bilinear sampling interpolates the four corners
 // in hardware while octave frequencies stay independent.
 const pixels=new Uint8Array(512*512)
 let rng=120
 for(let i=0;i<pixels.length;i++) pixels[i]=(rng=rng*16807%2147483647)&255
 const noise=new T.DataTexture(pixels,512,512,T.RedFormat)
 noise.generateMipmaps=true
 noise.magFilter=T.LinearFilter
 noise.minFilter=T.LinearMipmapLinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.needsUpdate=true
 uniforms.noiseField={value:noise}
 function environment(geometry,vertexShader,fragmentShader){
   const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader,fragmentShader}))
   mesh.frustumCulled=false
   scene.add(mesh)
   return mesh
 }
 const dome=new T.SphereGeometry(4500,32,24)
 const vertex=`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
 const underwater=environment(dome,vertex,'#define DEEP_VIEW 1\n'+surface)
 underwater.renderOrder=2
 const sky=environment(dome,vertex,common+`
 void main(){
  vec3 d=normalize(p-cameraPosition);
  gl_FragColor=vec4(cameraPosition.y<water?deep(d):sky(d),1.);
 }`)
 sky.renderOrder=2
 const full=new T.PlaneGeometry(2,2,300,300)
 const sparse=new T.PlaneGeometry(2,2,100,100)
 const waterMesh=environment(full,common+swell+`
 void main(){
 vec2 v=position.xy;
 vec2 x=v*(102.+1900.*pow(abs(v),vec2(7.)));
 p=vec3(x.x,water+sea(x).x,x.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,surface)
 waterMesh.renderOrder=1
 const boat=vessel(), sun=new T.DirectionalLight(), ambient=new T.HemisphereLight(0xbcfaff,0x123248,2)
 sun.position.set(-8,10,-5)
 const rim=new T.DirectionalLight(0x9ee8ff)
 rim.position.set(5,3,7)
 scene.add(rim)
 // Animate filtered illumination only on the ship, independent of chart state.
 for(const mesh of boat.children){
   mesh.material.onBeforeCompile=shader=>{
     shader.uniforms.abyssClock=uniforms.t
     shader.uniforms.surfaceLevel=uniforms.water
     shader.uniforms.rippleField=uniforms.noiseField
     shader.vertexShader='varying vec3 localHull;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n localHull=position;')
     shader.fragmentShader=`
       varying vec3 localHull;
       uniform float abyssClock,surfaceLevel;
       uniform sampler2D rippleField;
     `+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float column=surfaceLevel-localHull.y;
       vec2 uvHull=(localHull.xz+vec2(.51,-.27)*localHull.y)*.00048;
       float phase=abyssClock*.00032;
       float band=texture2D(rippleField,uvHull+vec2(phase,-phase)).r;
       float knot=texture2D(rippleField,uvHull.yx*1.73+vec2(-phase,.15)).r;
       float network=1.-smoothstep(.01,.12,abs(band+.33*knot-.64));
       float light=smoothstep(0.,5.,column)*exp(-max(0.,column)*.018);
       diffuseColor.rgb*=1.+light*(1.25*band+1.65*network);
     `)
   }
 }
 scene.add(boat,sun,ambient)
 scene.fog=new T.FogExp2(0x116276,.004)
 const dust=new Float32Array(10500)
 let seed=56
 for(let i=0;i<dust.length;i++)dust[i]=((seed=seed*16807%2147483647)/2147483647-.5)*240
 const cloud=new T.BufferGeometry()
 cloud.setAttribute('position',new T.BufferAttribute(dust,3))
 const snow=new T.Points(cloud,new T.PointsMaterial({color:0x91d6df,size:.12,transparent:true,opacity:.37,fog:false}))
 scene.add(snow)
 let a=2.18,e=.105,r=105,az=a,el=e,rad=r,last,drag
 canvas.style.touchAction='none'
 canvas.addEventListener('pointerdown',ev=>{canvas.setPointerCapture(ev.pointerId);drag=ev})
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 canvas.addEventListener('pointermove',ev=>{
   if(!drag)return
   a-=(ev.clientX-drag.clientX)*.006
   e=T.MathUtils.clamp(e+(ev.clientY-drag.clientY)*.006,-1.3,1.3)
   drag=ev
 })
 canvas.addEventListener('wheel',ev=>{
   ev.preventDefault()
   r=T.MathUtils.clamp(r*Math.exp(ev.deltaY*.001),64,224)
 },{passive:false})
 const contacts={ship:[],sub:[]}
 return function render(s,t,eco=false){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const scale=eco?Math.min(.5,480/w):1
   const width=Math.ceil(w*scale),height=Math.ceil(h*scale)
   if(canvas.width!==width||canvas.height!==height){
     renderer.setSize(width,height,false)
     camera.aspect=w/h
     camera.updateProjectionMatrix()
   }
   const k=1-Math.exp(-10*Math.max(0,t-(last??t)))
   last=t
   az+=(a-az)*k;el+=(e-el)*k;rad+=(r-rad)*k
   camera.position.setFromSphericalCoords(rad,Math.PI/2-el,az+.025*Math.sin(t*.24))
   camera.position.y+=3+.46*Math.cos(t*.36)
   camera.lookAt(0,3,-6)
   const depth=s.depth+2.3,below=depth-camera.position.y,submerged=below>0
   const sink=.23+.77*Math.exp(-Math.max(below,0)*.006)
   uniforms.water.value=depth
   uniforms.sink.value=sink
   uniforms.storm.value=s.storm??0
   uniforms.speed.value=s.speed
   uniforms.t.value=t
   underwater.visible=below>10 && s.depth>12
   sky.visible=waterMesh.visible=!underwater.visible
   waterMesh.geometry=eco?sparse:full
   snow.visible=submerged
   snow.position.z=(t*s.speed*.24)%80-40
   snow.rotation.y=.006*t
   sun.color.setHex(submerged?0x8ce8ff:0xffdfb3)
   sun.intensity=(submerged?4:3)*sink
   rim.intensity=(submerged?1.25:1.05)*sink
   ambient.intensity=2.5*sink
   scene.fog.color.setHex(submerged?0x106a83:0xc1c8cd).multiplyScalar(sink)
   scene.fog.density=submerged?.0045:.00072
   boat.rotation.z=.045*Math.sin(t*.88)*Math.exp(-s.depth*.1)
   boat.position.y=.55*Math.sin(t*1.26)*Math.exp(-s.depth*.1)
   Object.values(contacts).flat().forEach(m=>m.visible=false)
   const count={ship:0,sub:0}
   for(const c of s.contacts??[]){
     if(!(c.confidence>=.85)||Math.hypot(c.x-s.x,c.y-s.y)>2400)continue
     const kind=c.kind==="ship"?"ship":"sub"
     if(underwater.visible && kind==="ship") continue
     const i=count[kind]++
     let m=contacts[kind][i]
     if(!m){
       m=contacts[kind][i]=vessel(c.kind==='ship')
       scene.add(m)
     }
     m.visible=true
     m.position.set(c.x-s.x,depth-(c.depth||0),s.y-c.y).applyAxisAngle(new T.Vector3(0,1,0),s.heading*Math.PI/180)
     m.rotation.y=(s.heading-c.heading)*Math.PI/180
   }
   renderer.render(scene,camera)
 }
}
