import * as T from 'three'

export function height(x,z){
 const waves=.56*Math.sin(x*.14+z*.07)+.29*Math.cos(z*.29-x*.18)+.16*Math.sin(z*.37+x*.53)
 const d=Math.hypot(x+2,z+10)
 return waves*T.MathUtils.smoothstep(d,7,17)+.027*Math.sin(x*1.23+z*.92)
}
export function sequence(seed){
 return ()=> (seed=seed*16807%2147483647)/2147483647
}
const field=`
uniform float timeSea;
uniform sampler2D detail;
float valueAt(vec2 p){return texture2D(detail,p/256.).r;}
float broad(vec2 p){return .58*valueAt(p)+.28*valueAt(2.02*p)+.14*valueAt(4.1*p);}
vec3 waterLight(vec3 v){
 float t=timeSea*.13;
 float toward=max(dot(v,normalize(vec3(-.44,.85,-.43))),0.);
 float sun=pow(toward,9.);
 float h=smoothstep(-.47,.72,v.y);
 vec2 ray=v.xz/max(v.y+.38,.18);
 float bands=broad(vec2(ray.x-ray.y,ray.y*.19)*1.9+t*.22);
 vec3 c=mix(vec3(.002,.023,.041),vec3(.014,.162,.19),h);
 c+=vec3(.06,.39,.36)*(.35+sun)*smoothstep(.08,.89,v.y);
 c+=vec3(.12,.36,.32)*bands*(.16+sun)*smoothstep(-.4,.8,v.y);
 c+=vec3(.8,1.,.9)*pow(toward,72.)*.77;
 return c;
}
float pool(vec3 p){
 vec2 q=p.xz+.4*p.y;
 float a=valueAt(q*1.3+timeSea*.12);
 float b=valueAt(q*.94-timeSea*.086);
 return pow(max(0.,1.-abs(a-b)),12.);
}
`
export function sea(scene){
 const random=sequence(43263)
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.minFilter=T.LinearMipmapLinearFilter
 noise.magFilter=T.LinearFilter
 noise.generateMipmaps=true
 noise.needsUpdate=true
 const timeSea={value:0},detail={value:noise}
 const dome=new T.Mesh(new T.SphereGeometry(172,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{timeSea,detail},
  vertexShader:`varying vec3 v;
  void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:`${field}
  varying vec3 v;
  void main(){
   vec3 d=normalize(v);
   vec3 col=waterLight(d);
   vec2 uv=d.xz/max(.1,d.y);
   float glint=pow(broad(uv*38.+timeSea*.44),3.);
   col+=vec3(.53,.95,.93)*glint*smoothstep(.2,.86,d.y);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 dome.frustumCulled=false
 dome.renderOrder=-20
 scene.add(dome)
 const ao=new Uint8Array(512*512).fill(255)
 const contact=new T.DataTexture(ao,512,512,T.RedFormat)
 contact.minFilter=contact.magFilter=T.LinearFilter
 function shade(x,z,r,amount=.74){
   const px=x*4+256,pz=z*4+256,R=4*r
   for(let j=Math.max(0,Math.floor(pz-R));j<Math.min(512,pz+R);j++)
    for(let i=Math.max(0,Math.floor(px-R));i<Math.min(512,px+R);i++){
      const f=Math.max(0,1-((i-px)**2+(j-pz)**2)/R**2)
      ao[i+j*512]=Math.min(ao[i+j*512],Math.floor(255*(1-amount*f*f)))
    }
   contact.needsUpdate=true
 }
 function finish(m,sand=false){
   m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{timeSea,detail,contact:{value:contact}})
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec4 worldSite=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       worldSite=instanceMatrix*worldSite;
     #endif
     site=(modelMatrix*worldSite).xyz;
     #include <project_vertex>
    `)
    shader.fragmentShader=field+'uniform sampler2D contact; varying vec3 site;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 delta=site-cameraPosition;
     float dist=length(delta);
     // Let distant rays converge to the same water as the background dome.
     float localDetail=1.-smoothstep(14.,43.,dist);
     float wave=pool(site)*localDetail;
     ${sand?`
       vec2 p=site.xz;
       float swale=.5+.5*sin(p.x*13.+p.y*5.+broad(p*.72)*7.);
       float grit=valueAt(p*53.);
       float tone=.48+.56*broad(p*1.55)+.23*grit+.17*mix(.5,swale,localDetail);
       outgoingLight*=vec3(tone*1.05,tone,tone*.92)*texture2D(contact,p/128.+.5).r;
     `:''}
     outgoingLight*=.82+.19*broad(site.xz*.5)+.35*wave;
     float visibility=exp(-.024*dist-.00087*dist*dist);
     vec3 filterSea=vec3(exp(-.046*dist),1.,1.);
     vec3 ambientSea=waterLight(delta/max(dist,.01));
     float raypath=dot(site.xz+site.y*.43,vec2(.84,-.49));
     float shaft=broad(vec2(raypath*.69+timeSea*.094,site.y*.017));
     ambientSea+=vec3(.022,.095,.097)*pow(shaft,3.)*smoothstep(1.,8.,dist)*localDetail;
     outgoingLight=mix(ambientSea,outgoingLight*filterSea,visibility);
     #include <opaque_fragment>
    `)
   }
   m.customProgramCacheKey=()=>sand?'shelf-sand':'shelf-art'
 }
 const floor=new T.PlaneGeometry(196,196,204,204)
 floor.rotateX(-Math.PI/2)
 const pos=floor.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
 floor.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color:0x90917c,roughness:.95})
 finish(mat,true)
 const bed=new T.Mesh(floor,mat)
 bed.receiveShadow=true
 scene.add(bed)
 const dots=new T.BufferGeometry()
 dots.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2700*3},()=>random()*58-29),3))
 const snow=new T.Points(dots,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{timeSea},
   vertexShader:`uniform float timeSea;varying float alpha;
   void main(){
    vec3 p=position+vec3(.12,.035,.052)*timeSea;
    p.x+=.25*sin(position.y+timeSea*.37);
    vec3 dp=mod(p-cameraPosition+29.,58.)-29.;
    vec4 v=viewMatrix*vec4(dp+cameraPosition,1.);
    float d=length(dp);
    alpha=.43*smoothstep(.6,3.,d)*(1.-smoothstep(8.,27.,d));
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(18./max(1.,d),1.,4.);
   }`,
   fragmentShader:`varying float alpha;
   void main(){gl_FragColor=vec4(.72,.93,.87,alpha*(1.-smoothstep(.18,.5,length(gl_PointCoord-.5))));}`
 }))
 snow.frustumCulled=false
 scene.add(snow)
 const sun=new T.DirectionalLight(0xb5eeff,2.2)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:85})
 sun.shadow.normalBias=.023
 sun.shadow.bias=-.00023
 const fill=new T.HemisphereLight(0x96e6f5,0x587a81,1.56)
 const rim=new T.DirectionalLight(0x61c6e3,1.1)
 rim.position.set(5,2,-7)
 scene.add(fill,sun,sun.target,rim)
 // Align small benthic subjects with the actual terrain triangle. At this
 // scale, analytic height can differ by several leg lengths from the bed.
 function settle(pivot){
   const {x,z}=pivot.position
   const ray=new T.Raycaster(new T.Vector3(x,4,z),new T.Vector3(0,-1,0))
   const [surface]=ray.intersectObject(bed)
   pivot.position.y=surface.point.y
   pivot.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),surface.face.normal))
   // Local feathered occlusion follows the carapace, legs and two claws.
   const patch=new T.Mesh(new T.PlaneGeometry(.52,.76),new T.ShaderMaterial({
     transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,
     vertexShader:`varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 st;
     float oval(vec2 center,vec2 scale){
       vec2 d=(st-center)/scale;
       return 1.-smoothstep(0.,1.,dot(d,d));
     }
     void main(){
       float torso=oval(vec2(0.,-.08),vec2(.23,.29));
       float feet=oval(vec2(0.,.01),vec2(.36,.19));
       float claws=oval(vec2(.21,.17),vec2(.15,.14))+oval(vec2(-.21,.17),vec2(.15,.14));
       gl_FragColor=vec4(.01,.055,.057,.52*torso+.34*feet+.48*claws);
     }`
   }))
   patch.rotation.x=-Math.PI/2
   patch.position.y=.001
   pivot.add(patch)
 }
 return {shade,finish,settle,step(t,p){
    timeSea.value=t
    sun.position.set(p.x-16,p.y+34,p.z-17)
    sun.target.position.copy(p)
 }}
}
