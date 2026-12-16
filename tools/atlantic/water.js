import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {skyShader} from '../../atmosphere.js'
import {seaShader} from '../../float.js'

const noise=`
uniform float t,storm;
uniform bool polar;
uniform sampler2D randomField;
float n(vec2 p){return texture2D(randomField,p*.025).r;}
float fb(vec2 p){return .53*n(p)+.27*n(p*2.01)+.13*n(p*4.1)+.07*n(p*8.2);}
`
const sky=`
${noise}
${skyShader}
vec3 coast(vec3 eye){
 vec3 c=sky(eye);
 #ifdef OFFSHORE
   float veil=smoothstep(.02,.26,eye.y);
   c=mix(c,vec3(.61,.64,.68),.19*veil);
 #endif
 vec2 a=normalize(eye.xz);
 if(polar){
   // A second, colder headland with snow caught on the upper faces.
   float ridge=.116*fb(a*1.28)+.034*fb(a*5.1)+.014*fb(a*22.)-.012;
   float face=fb(vec2(eye.y*5.+a.x,a.y*1.3)*3.7);
   float snow=smoothstep(.043,.059,eye.y+.038*(face-.55));
   float light=.5+.5*dot(a,vec2(.9,.4359));
   vec3 rock=mix(vec3(.25,.35,.43),vec3(.70,.80,.86),snow)*(.63+.4*face+.15*light);
   c=mix(c*vec3(.83,.96,1.08),vec3(.54,.70,.84),.28);
   c=mix(c,rock,1.-smoothstep(ridge,ridge+.0015,eye.y));
   float shelf=.022*fb(a*3.75)+.008*fb(a*28.)-.012;
   c=mix(c,vec3(.35,.46,.57)*(.93+.14*face),1.-smoothstep(shelf,shelf+.0017,eye.y));
   return mix(vec3(.44,.55,.65),c,.24+.76*smoothstep(.012,.106,eye.y));
 }
 float m=.068*fb(a*1.31)-.009+.008*fb(a*13.);
 c=mix(c,vec3(.48,.54,.59)+.34*fb(a*.4+eye.y*5.),1.-smoothstep(m,m+.002,eye.y));
 m=.038*fb(a*2.0+4.)-.009+.006*fb(a*16.);
 c=mix(c,vec3(.35,.40,.45)+.22*fb(a*.8+eye.y*8.),1.-smoothstep(m,m+.001,eye.y));
 return mix(vec3(.48,.55,.59),c,smoothstep(-.006,.012,eye.y));
}`
export function scenery(scene,offshore=null,strait=null,ice=null){
 let seed=93765
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const randomField=new T.DataTexture(Uint8Array.from({length:256*256},()=>random()*256),256,256,T.RedFormat)
 randomField.wrapS=randomField.wrapT=T.RepeatWrapping
 randomField.magFilter=T.LinearFilter
 randomField.minFilter=T.LinearMipmapLinearFilter
 randomField.generateMipmaps=true
 randomField.needsUpdate=true
 const uniforms={polar:{value:false},randomField:{value:randomField},t:{value:0},storm:{value:.22},mode:{value:0}}
 const dome=new T.Mesh(new T.SphereGeometry(390,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,vertexShader:`varying vec3 d;
  void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
  fragmentShader:`${sky}
  varying vec3 d;
  uniform int mode;
  void main(){
    vec3 eye=normalize(d),c;
    if(mode==0)c=coast(eye);
    else if(mode==1){
      float sun=max(dot(eye,normalize(vec3(.53,.74,.48))),.0);
      float rays=fb(eye.xz/max(.25,eye.y+.75)*vec2(1.,.7)+t*.008);
      c=mix(vec3(.009,.062,.101),vec3(.06,.40,.47),smoothstep(-.68,.6,eye.y));
      c+=vec3(.38,.68,.64)*(.18+1.25*pow(sun,6.))*rays;
      c=mix(vec3(.024,.20,.265),c,smoothstep(-.015,.18,eye.y));
    }else c=mix(vec3(.055,.09,.12),vec3(.27,.34,.40),smoothstep(-1.1,.52,eye.y));
    gl_FragColor=vec4(c,1.);
  }`
 }))
 dome.renderOrder=-10
 const track=new T.Vector4(0,0,0,0)
 const sea=new Reflector(new T.PlaneGeometry(2,2,offshore?224:144,offshore?224:144),{textureWidth:640,textureHeight:432,multisample:0,shader:{
  uniforms:{...uniforms,launchTrack:{value:track},seaFrame:{value:new T.Vector4(0,0,1,0)},meters:{value:10},beam:{value:1},footprint:{value:5},tDiffuse:{value:null},color:{value:null},textureMatrix:{value:null}},
  vertexShader:`#define LIGHT_SEA
  uniform float t,storm,meters;
  ${seaShader}
  uniform mat4 textureMatrix;
  varying vec4 mirror;
  varying vec3 world;
  varying vec3 swell;
  void main(){
    vec2 b=position.xy;
    b*=9.+260.*pow(abs(b),vec2(4.));
    world=(modelMatrix*vec4(b,0.,1.)).xyz;
    mirror=textureMatrix*vec4(b,0.,1.);
    vec4 h=sea(world.xz*meters);
    world.y+=h.x/meters;
    swell=h.yzw;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,
  fragmentShader:`${noise}
  uniform sampler2D tDiffuse;
  uniform float meters,beam,footprint;
  #ifdef OFFSHORE
  uniform vec4 launchTrack;
  uniform vec4 berths[5];
  uniform bool coast;
  vec2 hullFrame(vec2 p,vec4 berth){
    return mat2(berth.z,-berth.w,berth.w,berth.z)*(p-berth.xy);
  }
  // Signed waterline distances in metres. One draw for the entire surface.
  float hullEdge(vec2 p){
    if(polar){
      vec2 berg=hullFrame(p,berths[0]);
      vec2 cutter=hullFrame(p,berths[1]);
      vec2 lab=hullFrame(p,berths[2]);
      vec2 floe=hullFrame(p,berths[3]);
      vec2 cold=hullFrame(p,berths[4]);
      float edge=min(length(berg*vec2(1.,.47))-9.,length(floe*vec2(1.,.7))-8.);
      float bow=max(abs(cutter.x)-9.1+9.*smoothstep(15.,40.,-cutter.y),abs(cutter.y)-39.);
      float ship=max(abs(lab.x)-6.1+6.*smoothstep(16.,31.,-lab.y),abs(lab.y)-30.);
      float cargo=max(abs(cold.x)-8.7+8.7*smoothstep(30.,57.,-cold.y),abs(cold.y)-56.);
      return min(min(edge,bow),min(ship,cargo));
    }
    if(coast){
      vec2 skerry=hullFrame(p,berths[0]);
      vec2 ferry=abs(hullFrame(p,berths[1]));
      vec2 well=hullFrame(p,berths[2]);
      vec2 timber=hullFrame(p,berths[3]);
      float reef=length(skerry*vec2(1.,1.13))-19.;
      float road=max(ferry.x-7.3+2.*smoothstep(20.,31.,ferry.y),ferry.y-31.);
      float fish=max(abs(well.x)-4.35+4.35*smoothstep(10.,19.,-well.y),abs(well.y)-18.7);
      float logs=max(abs(timber.x)-7.+7.*smoothstep(22.,41.,-timber.y),abs(timber.y)-41.);
      return min(min(reef,road),min(fish,logs));
    }
    vec2 legs=abs(hullFrame(p,berths[0]))-vec2(18.4,21.);
    vec2 barge=abs(hullFrame(p,berths[1]))-vec2(9.4,27.7);
    vec2 hotel=hullFrame(p,berths[3]);
    float bow=smoothstep(20.,49.,-hotel.y);
    float stern=smoothstep(32.,50.,hotel.y);
    float width=10.-bow*bow*10.-stern*2.6;
    float ferry=max(abs(hotel.x)-width,abs(hotel.y)-47.);
    float pontoon=length(max(barge,vec2(0.)))+min(max(barge.x,barge.y),0.);
    return min(min(length(legs)-1.82,pontoon),min(distance(p,berths[2].xy)-6.,ferry));
  }
  #endif
  varying vec4 mirror;
  varying vec3 world,swell;
  void main(){
   vec3 v=normalize(cameraPosition-world);
   vec2 p=world.xz*meters;
   vec2 chop=vec2(fb(p*.18+t*.07),fb(p*.16-t*.09))-.5;
   vec3 normal=normalize(vec3(-swell.x+chop.x*.36,1.,-swell.y+chop.y*.52));
   vec3 r=reflect(-v,normal);
   float g=1.-clamp(dot(normal,v),0.,1.);
   vec2 uv=mirror.xy/mirror.w+normal.xz*vec2(.115,.24);
   vec3 ref=texture2D(tDiffuse,clamp(uv,.003,.997)).rgb;
   #ifdef OFFSHORE
     // At grazing angles the reflected camera can see beyond its sky.
     if(coast||polar)ref=mix(vec3(.42,.51,.55),ref,smoothstep(.0,.075,v.y));
   #endif
   ref=mix(ref,pow(max(vec3(0.),ref),vec3(.48)),.44);
   float scatter=.55+.36*r.y+.33*chop.y;
   vec3 water=mix(vec3(.015,.085,.137),vec3(.13,.4,.45),scatter);
   vec2 local=world.xz;
   #ifdef OFFSHORE
     vec2 delta=world.xz-launchTrack.xy;
     float cs=cos(launchTrack.z),sn=sin(launchTrack.z);
     local=mat2(cs,-sn,sn,cs)*delta;
   #endif
   float edge=beam>.0?length(local/vec2(beam,footprint)):5.;
   water*=mix(.44,1.,smoothstep(.84,1.76,edge));
   vec3 c=mix(water,ref,.12+.81*pow(g,3.));
   c+=vec3(1.,.68,.42)*pow(max(0.,dot(r,normalize(vec3(-.55,.16,-.9)))),105.);
   float foam=smoothstep(.64,.82,fb(p*.29+t*.05)+swell.z*.74);
   c+=foam*.23;
   if(polar){
     c*=vec3(.80,.87,.99);
     float slush=fb(p*.016+vec2(.003*t,0.))+.18*fb(p*.16);
     float brash=smoothstep(.71,.74,slush)*smoothstep(.33,.58,fb(p*.72+t*.012));
     c=mix(c,vec3(.65,.77,.85),brash*.84);
   }
   float contact=1.-smoothstep(.015,.14,abs(edge-.97));
   c+=contact*smoothstep(.41,.75,fb(p*.21+t*.025))*.27;
   #ifdef OFFSHORE
     float rim=hullEdge(p);
     float flecks=fb(p*.34+t*.095);
     c*=1.-.33*(1.-smoothstep(.4,5.4,rim));
     float surge=1.-smoothstep(.22,1.55,abs(rim-.24+chop.x));
     c=mix(c,vec3(.72,.84,.86),surge*smoothstep(.31,.78,flecks)*((coast||polar)?.38:.65));
     // Workboat wash in metres, broken by the same chop as the sea.
     float aft=local.y*meters-6.;
     float x=abs(local.x*meters+chop.x*(.8+.05*max(aft,0.)));
     float ridge=abs(x-2.1-max(aft+10.,0.)*.19);
     float run=smoothstep(-14.,-5.,aft)*(1.-smoothstep(12.,58.,aft));
     float wash=run*max((1.-smoothstep(.15,1.8,ridge))*.72,
       smoothstep(-1.,4.,aft)*(1.-smoothstep(1.,2.8+.12*max(aft,0.),x)));
     c=mix(c,vec3(.81,.91,.94),wash*launchTrack.w*smoothstep(.12,.68,fb(p*.6-t*.35)));
   #endif
   c=mix(c,vec3(.48,.55,.59),smoothstep(40.,min(220.,94.+cameraPosition.y*14.-world.y*19.),distance(cameraPosition,world)));
   gl_FragColor=vec4(c,1.);
  }`
 }})
 const berths=new Map()
 if(offshore){
   dome.material.defines.OFFSHORE=1
   sea.material.defines.OFFSHORE=1
   // Reflector clones the shader uniforms when it builds the material.
   sea.material.uniforms.launchTrack.value=track
   sea.material.uniforms.coast={value:false}
   sea.material.uniforms.berths={value:null}
   for(const stops of [offshore,strait,ice].filter(Boolean))berths.set(stops,Array.from({length:5},(_,i)=>{
     const {x,z,bearing}=stops[i]??stops[0]
     const a=bearing*Math.PI/180
     return new T.Vector4(x,z,Math.cos(a),Math.sin(a))
   }))
 }
 sea.material.uniforms.randomField=uniforms.randomField
 sea.rotation.x=-Math.PI/2
 sea.frustumCulled=false
 const ground=new T.Mesh(new T.PlaneGeometry(440,440),new T.ShaderMaterial({
  uniforms,vertexShader:`varying vec3 point;
   void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
  fragmentShader:`${noise}
  varying vec3 point;
  void main(){
    vec2 p=point.xz;
    float grit=fb(p*3.)*.45+.23*fb(p*.6)+.32*n(p*14.);
    float ripple=.5+.5*sin(p.y*5.+fb(p*.08)*17.);
    float light=pow(1.-abs(fb(p*.2+t*.014)-.48),9.);
    vec3 c=mix(vec3(.035,.09,.105),vec3(.48,.56,.48),grit*(.72+ripple*.21+light*.48));
    c*=.54+.46*smoothstep(0.,5.,length(p));
    gl_FragColor=vec4(mix(c,vec3(.024,.20,.265),smoothstep(4.,32.,length(p))),1.);
  }`
 }))
 ground.rotation.x=-Math.PI/2
 const snow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(
  Array.from({length:4800},()=>random()*44-22),3)),new T.PointsMaterial({color:0xbceae5,opacity:.42,transparent:true,size:.029,depthWrite:false}))
 const shade=new T.Mesh(new T.PlaneGeometry(35,35),new T.ShadowMaterial({opacity:.38,transparent:true}))
 shade.rotation.x=-Math.PI/2
 shade.receiveShadow=true
 scene.add(dome,sea,snow,ground,shade)
 return (zone,t,meters,beam,footprint,boat,center)=>{
   uniforms.polar.value=sea.material.uniforms.polar.value=zone==='ice'
   if(offshore){
     sea.material.uniforms.coast.value=zone==='strait'
     sea.material.uniforms.berths.value=berths.get(zone==='ice'?ice:zone==='strait'?strait:offshore)
     track.set(boat.x/meters,boat.z/meters,boat.heading,Math.max(0,boat.speed/9))
     sea.position.set(center.x,0,center.z)
   }
   const wet=zone==='reef'||zone==='life'
   uniforms.mode.value=zone==='studio'?2:wet?1:0
   uniforms.t.value=sea.material.uniforms.t.value=t
   sea.material.uniforms.meters.value=meters
   sea.material.uniforms.beam.value=beam
   sea.material.uniforms.footprint.value=footprint
   sea.visible=!wet&&zone!=='studio'
   sea.position.y=zone==='air'?-4.5:0
   shade.visible=zone==='reef'
   shade.position.y=-.01
   snow.visible=ground.visible=wet
   snow.rotation.y=t*.009
   ground.position.y=zone==='reef'?-.012:-6
 }
}
