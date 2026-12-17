import * as T from 'three'

// A motion insert with a fictional dive model and entrained bubbles. All movement is
// evaluated from the supplied clock, so a cut, pause or replay needs no reset.
export function createCurrentTrail(scene){
  const group=new T.Group()
  group.name='Wake close-up'
  group.visible=false
  scene.add(group)
  const uniforms={clock:{value:0},phase:{value:0}}
  let seed=82931
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function add(geometry,vertexShader,fragmentShader,points=false){
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'uniform float clock,phase;\n'+vertexShader,
      fragmentShader:'uniform float clock,phase;\n'+fragmentShader
    })
    const object=points?new T.Points(geometry,material):new T.Mesh(geometry,material)
    object.frustumCulled=false
    group.add(object)
  }
  // Original exterior artwork in local camera space.
  const legacy=new T.Group()
  group.add(legacy)
  const enamel={value:new T.Vector3()}
  const colors=[new T.Vector3(.17,.65,.58),new T.Vector3(.92,.56,.12),new T.Vector3(.51,.72,.83)]
  const outline=[
    [0,-3.65],[.07,-3.64],[.14,-3.6],[.20,-3.54],[.25,-3.44],
    [.277,-3.31],[.284,-3.19],[.286,-2.78],[.286,1.56],
    [.281,1.82],[.267,2.05],[.234,2.34],[.184,2.65],
    [.138,2.93],[.115,3.19],[.105,3.38],[0,3.42]
  ]
  const shell=new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),48)
  shell.rotateX(Math.PI/2)
  const coating=new T.ShaderMaterial({
    uniforms:{...uniforms,enamel},
    vertexShader:`
      varying vec3 p,n,eye;
      void main(){
        p=position;n=normal;
        eye=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec3 enamel;
      uniform float clock;
      varying vec3 p,n,eye;
      float hash(vec2 x){
        vec3 v=fract(x.xyx*vec3(.103,.119,.139));
        v+=dot(v,v.yzx+31.89);
        return fract((v.x+v.y)*v.z);
      }
      float band(float a,float b,float x){
        float w=max(.001,fwidth(x)*.64);
        return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);
      }
      void main(){
        vec3 N=normalize(n),E=normalize(eye);
        float a=atan(p.y,p.x+.00001),z=p.z,r=abs(z);
        float grit=hash(floor(vec2(a*44.,z*85.)));
        float scuff=hash(floor(vec2(a*25.,z*7.)));
        vec3 steel=vec3(.22,.284,.305);
        vec3 col=steel*(.91+.15*scuff);
        col=mix(col,vec3(.082,.122,.137),1.-smoothstep(-2.92,-2.91,z));
        col=mix(col,vec3(.132,.18,.189),smoothstep(1.56,2.6,z));
        col=mix(col,enamel,band(-2.83,-2.56,z)+band(1.49,1.55,z));
        col=mix(col,vec3(.8,.78,.62),band(-2.54,-2.50,z));
        float seam=band(-2.946,-2.918,z)+band(-1.86,-1.842,z)+band(.67,.692,z)+band(1.68,1.71,z);
        col*=1.-.73*seam;
        float stencil=band(-1.48,-1.08,z)*band(-.16,.05,p.y);
        col=mix(col,vec3(.56,.61,.57),stencil*step(.64,fract(32.*z))*band(-.07,.01,p.y));
        float plate=band(-.019,.019,p.y)*band(-.96,.37,z);
        col*=1.-plate*.25;
        float chips=smoothstep(.87,.98,grit*scuff);
        col=mix(col,steel,chips);
        vec3 key=normalize(vec3(.25,1.,-.21));
        float top=max(0.,dot(key,N));
        float line=sin(p.z*3.61+clock*2.+sin(4.*p.x+clock));
        float gleam=pow(max(.0,dot(N,normalize(key+E))),29.);
        float rim=pow(1.-abs(dot(E,N)),3.);
        vec3 light=col*(vec3(.20,.29,.33)+top*vec3(.78,.91,.91));
        light+=vec3(.44,.75,.89)*(gleam*.62+rim*(.18+.32*top));
        light+=vec3(.17,.28,.32)*top*pow(.5+.5*line,5.);
        light+=vec3(.038,.134,.17)*smoothstep(.12,.96,-N.y)*(.42+rim);
        light*=.91+grit*.16;
        gl_FragColor=vec4(light,1.);
      }`
  })
  legacy.add(new T.Mesh(shell,coating))
  // Swept silhouette cutouts, shaded on both sides.
  const shape=new T.Shape()
  shape.moveTo(2.32,.1);shape.lineTo(2.78,.49);shape.lineTo(3.22,.49)
  shape.lineTo(3.1,.085);shape.closePath()
  const trim=new T.ExtrudeGeometry(shape,{depth:.026,bevelThickness:.006,bevelSize:.008,bevelSegments:1})
  trim.translate(0,0,-.013)
  trim.rotateY(-Math.PI/2)
  const panels=[]
  for(let i=0;i<4;i++){
    const panel=trim.clone()
    panel.rotateZ(i*Math.PI/2+.17)
    panels.push(panel)
  }
  const edge=new T.BufferGeometry()
  for(const key of ['position','normal']){
    edge.setAttribute(key,new T.Float32BufferAttribute(panels.flatMap(p=>Array.from(p.attributes[key].array)),3))
  }
  legacy.add(new T.Mesh(edge,coating))
  // A single point call carries the bright centre, broad diffused wash,
  // fine bubble rims, and a few flecks drifting through the foreground.
  const bubbles=new T.BufferGeometry()
  const count=2500,values=new Float32Array(count*3),kind=new Float32Array(count)
  for(let i=0;i<count;i++){
    values.set([random(),random(),random()],3*i)
    kind[i]=i<1350?0:i<1540?1:i<2250?2:3
  }
  bubbles.setAttribute('position',new T.BufferAttribute(values,3))
  bubbles.setAttribute('kind',new T.BufferAttribute(kind,1))
  add(bubbles,`
    attribute float kind;
    varying float alpha,mode;
    void main(){
      mode=kind;
      float a=position.y*6.2831853;
      float u=position.z;
      float age=fract(position.x+clock*(.38+.14*u));
      float radius=(.08+1.55*age)*(.23+.85*u);
      float spin=a+age*(4.+8.*u);
      float z=3.25+age*22.;
      vec3 p=vec3(cos(spin),sin(spin),0.)*radius;
      p.xy+=vec2(.32*sin(age*13.+clock*1.4),1.4*age+.22*cos(age*18.-clock))*age;
      p.z=z;
      float size=.021+.084*u*u;
      alpha=(.44+.56*u)*(1.-smoothstep(.25,1.,age))*smoothstep(0.,.038,age);
      // Grow the wake from the hull instead of showing a full ribbon on frame one.
      alpha*=smoothstep(-.06,.07,clock-.28-age*2.15);
      p.z+=.27*sin(a*13.+u*31.);
      if(kind>2.5){
        float w=fract(position.x+clock*(.24+.17*u));
        p=vec3(17.*cos(a)*u,10.*sin(a)*u,40.*w-24.);
        size=.027+.054*u;
        alpha=.49*sin(w*3.14159);
      }else if(kind>1.5){
        p.xy*=1.73;
        p.z-=.27;
        alpha*=.58;
        size*=.41;
      }else if(kind>.5){
        size=.82+2.6*age;
        alpha*=.088;
      }
      vec4 mv=modelViewMatrix*vec4(p,1.);
      alpha*=smoothstep(1.,5.,-mv.z);
      gl_PointSize=clamp(630.*size/max(.1,-mv.z),1.,98.);
      gl_Position=projectionMatrix*mv;
    }`,`
    varying float alpha,mode;
    void main(){
      vec2 v=2.*gl_PointCoord-1.;
      float d=dot(v,v);
      if(d>1.)discard;
      vec3 col=vec3(.67,.88,.96);
      float brightness=1.-d;
      if(mode<.5){
        vec2 l=v+vec2(.29,.6);
        float shine=exp(-dot(l,l)*17.);
        float rim=exp(-abs(d-.65)*6.);
        brightness=.174+.49*rim+shine;
        col=mix(vec3(.52,.86,.94),vec3(1.),shine+.5*rim);
      }else if(mode<1.5){
        brightness=exp(-d*4.);
        col=vec3(.32,.84,.97);
      }
      gl_FragColor=vec4(col,brightness*alpha);
    }`,true)
  return function draw(progress,seconds,card=0,showModel=true){
    group.visible=progress!=null
    if(!group.visible)return
    legacy.visible=showModel
    uniforms.clock.value=seconds
    uniforms.phase.value=progress
    enamel.value.copy(colors[card]??colors[0])
  }
}
