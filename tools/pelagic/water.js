import * as T from 'three'

function sequence(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647
}

// Sample the surface in world metres so orbiting never rotates the light field.
const ocean=`
uniform sampler2D grain;
uniform float clockSea;
uniform vec3 surfaceSun;
uniform float surfaceHeight;
uniform vec3 tint;
uniform float haze;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float bands(vec2 p){return .54*n(p)+.28*n(p*2.13)+.13*n(p*4.24)+.05*n(p*8.9);}
vec3 water(vec3 v){
  float t=clockSea*.17;
  float up=smoothstep(-.45,.49,v.y);
  float glow=max(dot(v,surfaceSun),0.);
  vec3 c=mix(vec3(.0006,.006,.016),vec3(.009,.138,.215),up*up);
  float h=max(surfaceHeight-cameraPosition.y,.5);
  vec3 pole=normalize(cross(surfaceSun,vec3(.1,0.,1.)));
  vec3 lat=cross(surfaceSun,pole);
  vec3 perp=v-surfaceSun*dot(surfaceSun,v);
  vec3 through=cameraPosition+h*surfaceSun/surfaceSun.y;
  float az=atan(dot(perp,lat),dot(perp,pole));
  vec2 axis=vec2(cos(az),sin(az));
  vec2 field=axis*19.+through.xz*.38;
  float shafts=bands(field+vec2(.2,-.25)*t);
  float beams=pow(shafts,3.)+.48*pow(bands(2.2*field-t*.28),6.);
  c+=vec3(.013,.153,.178)*(.13+glow*glow)*(.35+beams*1.7)*smoothstep(-.65,.68,v.y);
  c+=vec3(.105,.39,.41)*pow(glow,4.4)*(.6+beams);
  if(v.y>.075){
    vec2 p=cameraPosition.xz+h*v.xz/max(v.y,.075);
    vec2 uv=mat2(.73,.68,-.68,.73)*p*vec2(.83,1.8);
    float swell=bands(uv*.32+vec2(t,-t*.27));
    vec2 ripples=uv+vec2(1.1*swell,2.2*swell);
    float a=bands(ripples+vec2(-t,t*.51));
    float b=bands(2.4*ripples-vec2(-t,t*.58));
    float glint=smoothstep(.35,.78,a)*(.38+.62*b);
    float shimmer=smoothstep(.55,.86,b+.33*(a-.5));
    float veil=smoothstep(.075,.38,v.y);
    c*=1.+veil*(a-.55)*1.08;
    c+=vec3(.095,.29,.32)*veil*(glint+shimmer)*(.2+2.8*pow(glow,5.));
    c+=vec3(1.3,1.7,1.55)*pow(glow,24.)*(.28+glint+shimmer*3.);
  }
  return c*tint;
}
`

export function lightWater(scene){
  const random=sequence(61293)
  const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=noise.needsUpdate=true
  const uniforms={
    haze:{value:0},tint:{value:new T.Vector3(1,1,1)},clockSea:{value:0},grain:{value:noise},surfaceHeight:{value:12},
    surfaceSun:{value:new T.Vector3(.68,.82,-.21).normalize()}
  }
  const dome=new T.Mesh(new T.SphereGeometry(145,32,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+ray,1.);
      }`,
    fragmentShader:ocean+`
      varying vec3 ray;
      void main(){
        gl_FragColor=vec4(water(normalize(ray)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dome.renderOrder=-5
  dome.frustumCulled=false
  scene.add(dome)
  function finish(material){
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.vertexShader='varying vec3 subject;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        subject=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>`)
      shader.fragmentShader=ocean+'varying vec3 subject;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 line=subject-cameraPosition;
        float path=length(line);
        vec2 plane=subject.xz+(surfaceHeight-subject.y)*surfaceSun.xz/surfaceSun.y;
        float t=.18*clockSea;
        float a=n(plane*.95+vec2(t,-.72*t));
        float b=n(plane*1.37-vec2(.8*t,t));
        float caustic=pow(max(0.,1.-abs(a-b)),11.);
        float skyNormal=max(0.,(vec4(normal,0.)*viewMatrix).y);
        float glow=.67+.48*bands(plane*.41+t*.35)+.47*caustic;
        outgoingLight*=mix(.89,glow,skyNormal);
        vec3 transmission=exp(-path*vec3(.071,.03,.022));
        vec3 scatter=water(line/max(path,.01));
        outgoingLight=transmission*outgoingLight+scatter*(1.-exp(-.022*path));
        outgoingLight=mix(outgoingLight,scatter,haze*smoothstep(5.,17.,path));
        #include <opaque_fragment>`)
    }
    material.customProgramCacheKey=()=> 'pelagic'
  }
  const key=new T.DirectionalLight(0xe6ffff,2.25)
  key.position.set(-3,7,-3)
  const rim=new T.DirectionalLight(0x9cefff,2.3)
  rim.position.copy(uniforms.surfaceSun.value)
  scene.add(key,rim,new T.HemisphereLight(0xd6f6ff,0x36657f,1.65))
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:4300*3},()=>40*random()-20),3))
  const snow=new T.Points(dust,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clockSea;
      varying float alpha;
      void main(){
        float s=fract(position.z*27.);
        vec3 p=position+clockSea*vec3(.062,-.028,.004)+.07*sin(clockSea*.5+position*2.);
        p=mod(p-cameraPosition+20.,40.)-20.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
        float d=length(p);
        gl_PointSize=clamp((7.+13.*s)/max(.3,d),1.,8.);
        alpha=(.09+.3*s)*smoothstep(.15,2.,d)*(1.-smoothstep(6.,20.,d));
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        float a=1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.58,.94,1.,a*alpha);
      }`
  }))
  snow.frustumCulled=false
  scene.add(snow)
  return {finish,update(t,height,index){
    const sun=uniforms.surfaceSun.value
    sun.set(.68,.82,[-.21,.38,-.42,.12][index]).normalize()
    rim.position.copy(sun)
    uniforms.tint.value.fromArray([[.92,1,1.04],[1.08,1.15,.74],[.8,.96,1.22],[.87,.85,1.2]][index])
    uniforms.haze.value=index===3?.74:.08
    uniforms.clockSea.value=t
    uniforms.surfaceHeight.value=height
  }}
}
