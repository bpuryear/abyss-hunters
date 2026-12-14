import * as T from 'three'
import {waterLevel} from './integrity.js'

// Independent water levels for all three bays. Visual time comes from the scene
// so the surface, droplet paths and lamps all hold still while paused.
export function createFlooding(){
  const group=new T.Group()
  group.name='Compartment water'
  const floor=-2.3,ceiling=2.3,front=.79
  const levels={value:new T.Vector3()},clock={value:0},damage={value:new T.Vector3()}
  const uniforms={levels,clock,damage}
  const shared=`
    uniform float clock;
    uniform vec3 levels,damage;
    float waterline(float x,int bay){
      float level=levels[bay];
      float chop=.049*sin(x*1.85+clock*2.6)+.026*sin(x*3.77-clock*3.3)
                +.012*sin(x*9.42+clock*5.7);
      return level+chop*smoothstep(0.,.15,min(level+2.3,2.3-level));
    }
  `
  // Join a vertical front face and a shallow reflective top in a single draw.
  const points=[],faces=[]
  for(let bay=-1;bay<=1;bay++)for(let i=0;i<=80;i++){
    const x=bay*10+9.69*(i/80-.5),k=points.length/3
    points.push(x,floor,front,x,0,front,x,0,-2.35)
    if(i)for(const j of [k,k+1])faces.push(j-3,j,j+1,j-3,j+1,j-2)
  }
  const surface=new T.BufferGeometry()
  surface.setAttribute('position',new T.Float32BufferAttribute(points,3))
  surface.setIndex(faces)
  const water=new T.Mesh(surface,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:shared+`
      varying vec3 p;
      varying float column;
      void main(){
        p=position;
        int bay=int(floor(p.x*.1+1.5));
        // Every strip is disconnected. Collapse its top and front when dry.
        if(levels[bay]<=-2.3){gl_Position=vec4(2.,2.,2.,1.);return;}
        float h=waterline(p.x,bay);
        if(p.y==0.)p.y=h;
        column=h-p.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      varying float column;
      uniform float clock;
      void main(){
        float depth=.79-p.z;
        float ripple=sin(p.x*5.6+clock*2.7+sin(p.x*2.-clock)+depth*11.);
        float thread=sin(p.x*11.1-clock*1.7+sin(p.y*7.+clock)*.8);
        float sheen=smoothstep(.83,1.,ripple)*smoothstep(.17,1.,thread);
        float crest=1.-smoothstep(.013,.085,column+depth*.15);
        float surface=exp(-column*3.);
        vec3 color=mix(vec3(.015,.19,.24),vec3(.045,.54,.56),surface);
        color+=vec3(.07,.18,.2)*(ripple*.22+thread*.08)*surface;
        color=mix(color,vec3(.67,1.,.95),.78*crest+.36*sheen*surface);
        gl_FragColor=vec4(color,.48+.41*crest+.12*surface);
      }`
  }))
  water.renderOrder=4
  group.add(water)
  const drops=new Float32Array(3*3*95)
  let seed=93
  for(let i=0;i<drops.length;i+=3){
    drops[i]=Math.floor(i/285)
    drops[i+1]=(seed=seed*16807%2147483647)/2147483647
    drops[i+2]=(seed=seed*16807%2147483647)/2147483647
  }
  const sprayGeometry=new T.BufferGeometry()
  sprayGeometry.setAttribute('position',new T.BufferAttribute(drops,3))
  const spray=new T.Points(sprayGeometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:shared+`
      varying float alpha;
      void main(){
        int i=int(position.x);
        float n=position.y,mark=damage[i];
        float f=fract(position.z+clock*(1.1+n*.43));
        float x=(position.x-1.)*10.-4.57+f*(1.1+.93*mark+.8*n);
        float y=1.33+f*(n-.34)*.96-4.58*f*f;
        float gap=y-waterline(x,i);
        alpha=step(.5,mark)*smoothstep(-.14,.04,gap)*(.46+n*.52);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,.36-.16*n,1.);
        gl_PointSize=1.25+n*1.12+mark*.22;
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        float radial=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.66,.94,.99,alpha*(1.-smoothstep(.19,.5,radial)));
      }`
  }))
  spray.frustumCulled=false
  spray.renderOrder=5
  group.add(spray)
  const lamps=[]
  const light=new T.PlaneGeometry(1.4,1.4)
  for(let i=0;i<3;i++){
    const lamp=new T.Mesh(light,new T.ShaderMaterial({
      uniforms:{clock,brightness:{value:0}},transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 v;
        void main(){
          v=uv-.5;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 v;
        uniform float clock,brightness;
        void main(){
          float d=length(v);
          float pulse=.57+.43*pow(.5+.5*cos(clock*4.),3.);
          float glow=exp(-d*9.)*pulse;
          float core=1.-smoothstep(.074,.094,d);
          gl_FragColor=vec4(1.,.41+.35*core,.065+.21*core,core+glow*brightness);
        }`
    }))
    lamp.position.set((i-1)*10+2.85,1.9,.45)
    lamp.renderOrder=6
    lamps.push(lamp)
    group.add(lamp)
  }
  function update(own,time){
    clock.value=time
    damage.value.set(own.drive,own.helm,own.trim)
    water.visible=spray.visible=false
    lamps.forEach((lamp,i)=>{
      const mark=damage.value.getComponent(i)
      // Legacy snapshots tracked only total water. Reproduce their level.
      const fraction=own.rooms ? own.rooms[i]/200 : waterLevel(own)
      const level=T.MathUtils.lerp(floor,ceiling,T.MathUtils.clamp(fraction,0,1))
      levels.value.setComponent(i,level)
      water.visible||=fraction>0
      spray.visible||=mark>0&&level<1.65
      lamp.visible=mark>0
      lamp.material.uniforms.brightness.value=mark===2?1.75:1
    })
  }
  update({drive:0,helm:0,trim:0,water:0},0)
  return {group,update}
}
