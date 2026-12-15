import * as T from 'three'
import {sampleHull} from './footprint.js'

// Keep each patch fixed to the bed where it was disturbed. Pull the
// rectangular sample in towards the rounded end of the boat.
function anchor(stamp,bed){
  const point={}
  sampleHull(bed,stamp.x,stamp.y,stamp.heading,point)
  const h=stamp.heading*Math.PI/180,c=Math.cos(h),d=Math.sin(h)
  const u=point.along*.88,v=point.across*.42
  return {x:stamp.x+d*u+c*v,y:stamp.y+c*u-d*v,c,d}
}

// One reusable batch, eight simulated seconds. No wall-clock animation.
const count=18
export function sediment(scene,uniforms,common){
  const origins=new WeakMap()
  let mesh,centres,traits
  function create(){
    const g=new T.InstancedBufferGeometry()
    g.setIndex([0,1,2,0,2,3])
    g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
    const field=key=>{
      const attr=new T.InstancedBufferAttribute(new Float32Array(8*count*4),4)
      attr.setUsage(T.DynamicDrawUsage)
      g.setAttribute(key,attr)
      return attr
    }
    centres=field('centre')
    traits=field('trait')
    mesh=new T.Mesh(g,new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      vertexShader:`
        attribute vec4 centre,trait;
        varying vec2 coord;
        varying vec4 cloud;
        void main(){
          coord=position.xy;
          vec4 eye=modelViewMatrix*vec4(centre.xyz,1.);
          eye.xy+=position.xy*centre.w*vec2(1.34,.86);
          cloud=vec4(trait.xyz,1.-smoothstep(110.,260.,length(eye.xyz)));
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:common+`
        varying vec2 coord;
        varying vec4 cloud;
        void main(){
          float r=dot(coord,coord);
          if(r>=1.)discard;
          vec2 uv=coord*2.4+cloud.y+vec2(.17,-.31)*cloud.z;
          float dust=fb(uv+.8*fb(uv*.7))+.23*fb(uv*5.);
          float opacity=smoothstep(.24,.91,dust)*(1.-smoothstep(.03,1.,r));
          vec3 tint=mix(vec3(.11,.19,.19),vec3(.49,.48,.36),dust+.19*coord.y);
          gl_FragColor=vec4(tint*waterTint.rgb,opacity*cloud.x*cloud.w);
        }`
    }))
    mesh.frustumCulled=false
    scene.add(mesh)
  }
  return (s,stamps,bed,eye,water,fraction,light)=>{
    if(mesh)mesh.visible=false
    if(!stamps?.length||!bed||eye.lengthSq()>380*380)return
    if(!mesh)create()
    let n=0
    const h=s.heading*Math.PI/180,c=Math.cos(h),d=Math.sin(h)
    for(const stamp of stamps){
      const age=s.time-stamp.time+fraction
      if(age<0||age>=8)continue
      if(!origins.has(stamp))origins.set(stamp,anchor(stamp,bed))
      const a=origins.get(stamp)
      const flow=Math.min(1,stamp.speed/12)
      const amount=(1-age/8)**1.4*(.42+.58*flow)
      for(let i=0;i<(light?9:count);i++){
        const seed=i+stamp.time*19
        const spread=1+.19*age
        const u=5.8*Math.sin(seed*7.23)*spread-age*flow*.55
        const v=3.9*Math.cos(seed*3.71)*spread
        const x=a.x+a.d*u+a.c*v,y=a.y+a.c*u-a.d*v
        const z=bed.elevation(x,y)
        if(!(z<0))continue
        const dx=x-s.x,dz=s.y-y
        const size=(1.65+1.05*Math.sin(seed*1.7))*(1+.16*age)
        const lift=.26+size*(.29+.15*Math.cos(seed*4.2))+.19*age
        centres.setXYZW(n,c*dx+d*dz,water+z+lift,c*dz-d*dx,size)
        traits.setXYZW(n,amount*(light?.84:.58),seed%167,age,0)
        n++
      }
    }
    if(!n)return
    centres.needsUpdate=traits.needsUpdate=true
    mesh.geometry.instanceCount=n
    mesh.visible=true
  }
}
