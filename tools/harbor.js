import * as T from 'three'

// Isolated art test for the two Blender exports, in metres. The camera
// follows the launch. The moving water and wake are presentation effects.
export function harbor(renderer,items){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.15,1400), mirror=camera.clone()
  function ship(id){
    const o=items.find(i=>i.id===id).model.clone(true)
    o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);o.visible=true
    scene.add(o)
    return o
  }
  const launch=ship('Kestrel'), tender=ship('Haldor')
  scene.fog=new T.FogExp2(0xb8c8cf,.00265)
  scene.add(new T.HemisphereLight(0xe5efff,0x7294a2,1.85))
  function sun(x,y,z,c,p){
    const l=new T.DirectionalLight(c,p)
    l.position.set(x,y,z)
    scene.add(l)
  }
  sun(4,2,-6,0xffd09a,3.65)
  sun(-4,3,3,0xcde7ff,1.65)
  sun(1,3,5,0xfff7e9,.62)
  const data=new Uint8Array(256*256)
  let seed=7819
  for(let i=0;i<data.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    data[i]=seed>>>24
  }
  const tex=new T.DataTexture(data,256,256,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  const rt=new T.WebGLRenderTarget(640,360)
  const u={
    grain:{value:tex},clockT:{value:0},reflection:{value:rt.texture},
    beam:{value:new T.Vector3()},origin:{value:new T.Vector2()},side:{value:new T.Vector2()}
  }
  const noise=`
    uniform sampler2D grain;
    uniform float clockT;
    uniform vec3 beam;
    float n(vec2 p){return texture2D(grain,p/256.).r;}
    float fb(vec2 p){
      mat2 m=mat2(1.73,1.25,-1.25,1.73);
      return .52*n(p)+.26*n(m*p)+.14*n(m*m*p)+.08*n(m*m*m*p);
    }
  `
  const sky=new T.Mesh(new T.SphereGeometry(900,32,16),new T.ShaderMaterial({
    uniforms:u,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:noise+`
      varying vec3 ray;
      void main(){
        vec3 r=normalize(ray);
        float h=r.y,x=atan(r.x,-r.z);
        float d=length(r-beam);
        vec3 col=mix(vec3(.84,.83,.75),vec3(.14,.30,.46),smoothstep(-.025,.33,h));
        float warm=exp(-4.5*d);
        col+=vec3(.55,.16,-.07)*warm;
        vec2 p=vec2(x*5.+clockT*.012,h*46.);
        float clouds=fb(p+2.*n(p*.47));
        col=mix(col,mix(vec3(.30,.39,.49),vec3(1.,.75,.55),warm),smoothstep(.44,.8,clouds)*.69);
        col+=vec3(1.,.68,.32)*(.04/(.025+d)+1.-smoothstep(.011,.013,d));
        for(int i=0;i<3;i++){
          float j=float(i);
          float s=x*6.+j*21.;
          float ridge=.035+.125*fb(vec2(s,31.))+.022*n(vec2(13.*s,5.))+.009*n(vec2(54.*s,7.));
          ridge*= (1.-.27*j)*(1.-.64*exp(-23.*pow(abs(x-atan(beam.x,-beam.z)),2.)));
          float detail=fb(vec2(98.*x+36.*h,h*34.+j*4.));
          vec3 rock=mix(vec3(.34,.43,.51),vec3(.066,.144,.198),j*.5);
          rock+=.10*(detail-.5)+vec3(.48,.30,.16)*warm;
          rock+=vec3(.36,.34,.31)*smoothstep(.103,.13,h+.075*(detail-.4));
          rock=mix(rock,vec3(.65,.73,.75),.66*exp(-32.*max(0.,h)));
          col=mix(col,rock,1.-smoothstep(ridge-.0008,ridge+.0008,h));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=10;scene.add(sky)
  const sea=new T.Mesh(new T.PlaneGeometry(1,1,200,180),new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`
      uniform float clockT;
      varying vec3 world;
      varying vec4 clipPos;
      void main(){
        float v=uv.y;
        vec2 p=vec2(position.x*(65.+1100.*v*v*v*v),cameraPosition.z-2.-33.*v-620.*pow(v,8.));
        p+=vec2(clockT*2.7,clockT*1.65);
        float a=.037*sin(dot(p,vec2(.8,1.7))+clockT*1.4)+.024*sin(dot(p,vec2(2.1,-1.2))-clockT*2.)+.012*sin(p.y*4.+clockT);
        world=vec3(p.x-clockT*2.7,a,p.y-clockT*1.65);
        gl_Position=clipPos=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:noise+`
      varying vec3 world;
      varying vec4 clipPos;
      uniform sampler2D reflection;
      uniform vec2 origin,side;
      void main(){
        vec2 q=world.xz-origin;
        vec2 b=vec2(dot(q,side),dot(q,vec2(-side.y,side.x)));
        vec2 p=world.xz+clockT*vec2(2.7,1.65);
        vec3 eye=normalize(cameraPosition-world);
        float fade=smoothstep(.015,.21,eye.y);
        float rip=n(p*vec2(2.,6.)+clockT*.57);
        float fine=n(p*vec2(8.,17.)-clockT);
        float rough=n(p*vec2(.7,1.7)+clockT*.34);
        vec2 slope=vec2(rough+.42*rip+.19*fine-.805,rip+.52*rough+.31*fine-.915);
        slope+=.42*vec2(sin(p.x*2.+p.y+clockT),sin(p.y*2.+p.x*.7-clockT));
        vec3 normal=normalize(vec3(.135*slope.x,1.,.18*slope.y));
        vec2 uv=.5+.5*clipPos.xy/clipPos.w;
        uv.y=1.-uv.y;
        vec3 refl=texture2D(reflection,clamp(uv+slope*vec2(.022,.104)*(.18+fade),.001,.999)).rgb;
        float f=pow(1.-clamp(dot(eye,normal),0.,1.),4.);
        vec3 c=mix(vec3(.012,.072,.105),vec3(.024,.145,.166),rough);
        c=mix(c,refl*vec3(.73,.87,.95),.19+.78*f);
        float glint=max(0.,dot(reflect(-eye,normal),beam));
        c+=vec3(1.,.68,.36)*(pow(glint,640.)*2.4+.15*pow(glint,44.));
        c*=.44+.56*smoothstep(.65,1.25,length(b/vec2(2.45,7.8)));
        float z=b.y+5.95, x=abs(b.x);
        float billow=fb(b*vec2(3.,1.65)-vec2(0.,clockT*4.4));
        float line=abs(x-(1.65*(1.-exp(-max(0.,z)*.62))+.155*z)+.6*(billow-.5));
        float edge=1.-smoothstep(.02,.36+.055*max(z,0.),line);
        float churn=smoothstep(10.7,12.6,z)*(1.-smoothstep(.2,2.9,x));
        float foam=(edge+churn)*smoothstep(-.34,.93,z)*exp(-max(z-5.,0.)*.063);
        c=mix(c,vec3(.74,.86,.87),clamp(foam*(.24+smoothstep(.35,.70,billow+.23*(fine-.5))),0.,.94));
        c=mix(c,vec3(.46,.56,.61),1.-exp(-.000007*dot(q,q)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  sea.frustumCulled=false;scene.add(sea)
  const plane=[new T.Plane(new T.Vector3(0,1,0),.03)]
  function draw(t,w,h){
    const ar=w/h, portrait=Math.max(0,Math.min(1,(1.45-ar)*1.3))
    const span=Math.max(10.9,16.3/ar), depth=span/.574
    const pitch=.095-.033*portrait
    camera.aspect=ar;camera.updateProjectionMatrix()
    camera.position.set(0,span*(.403-.10*portrait)+.07*Math.sin(.69*t),depth)
    camera.rotation.x=-pitch+.003*Math.sin(.47*t)
    const yaw=-2.15-.25*portrait+.034*Math.sin(t*.32)
    launch.rotation.set(.018*Math.sin(1.83*t)+.012,yaw,.029*Math.sin(t*1.47),'YXZ')
    launch.position.set(-.77+.29*Math.sin(.37*t),.043*Math.sin(1.69*t),0)
    tender.position.set(-27-11*Math.sin(t*.095),.055*Math.sin(t),depth-Math.max(238,162/ar))
    tender.rotation.y=-1.16
    u.side.value.set(Math.cos(yaw),-Math.sin(yaw))
    u.origin.value.set(launch.position.x,0)
    u.clockT.value=t
    u.beam.value.set(.168*Math.min(ar,2.1),.072,-1).normalize()
    mirror.copy(camera)
    mirror.position.y*=-1;mirror.rotation.x*=-1
    rt.setSize(Math.min(768,Math.round(440*ar)),Math.min(560,Math.round(768/ar)))
    const target=renderer.getRenderTarget(), planes=renderer.clippingPlanes
    sea.visible=false
    try{
      renderer.setRenderTarget(rt)
      renderer.clippingPlanes=plane
      renderer.render(scene,mirror)
    }finally{
      renderer.clippingPlanes=planes
      renderer.setRenderTarget(target)
      sea.visible=true
    }
    renderer.render(scene,camera)
  }
  function dispose(){
    for(const m of [sea,sky]){m.geometry.dispose();m.material.dispose()}
    tex.dispose();rt.dispose()
  }
  return {draw,dispose}
}
