import * as T from 'three'

// A single shared noise field. Sample it at different rotations as the smoke
// rolls. Keeping the octaves out of the fragment shader helps at close range.
let cloud
function noiseField() {
  if (cloud) return cloud
  const n=128, data=new Uint8Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let value=0
    for(let s=32;s>=2;s/=2){
      const i=Math.floor(x/s),j=Math.floor(y/s)
      const smooth=u=>u*u*(3-2*u)
      const a=smooth(x/s-i),b=smooth(y/s-j)
      const rand=(u,v)=>{
        const r=43758.5453*Math.sin(u*12.9898+v*78.233+s)
        return r-Math.floor(r)
      }
      value+=Math.sqrt(s)*((1-b)*((1-a)*rand(i,j)+a*rand(i+1,j))
        +b*((1-a)*rand(i,j+1)+a*rand(i+1,j+1)))
    }
    data[x+n*y]=Math.floor(value*15.9)
  }
  cloud=new T.DataTexture(data,n,n,T.RedFormat)
  cloud.minFilter=cloud.magFilter=T.LinearFilter
  cloud.needsUpdate=true
  return cloud
}

export function shipEffects(scene) {
  const geometry=new T.InstancedBufferGeometry()
  const plane=new T.PlaneGeometry()
  geometry.setIndex(plane.index)
  geometry.setAttribute('position',plane.attributes.position)
  const attr=(name,size)=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(80*size),size)
    geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  }
  const offset=attr('offset',3), form=attr('form',4), tint=attr('tint',4)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{field:{value:noiseField()}},
    vertexShader:`
      attribute vec3 offset;
      attribute vec4 form,tint;
      varying vec4 pigment;
      varying vec2 st, sampleAt;
      varying float heat;
      void main(){
        vec4 p=modelViewMatrix*vec4(offset,1.);
        st=position.xy*2.;
        float c=cos(form.z),s=sin(form.z);
        sampleAt=.5+.34*mat2(c,s,-s,c)*st;
        heat=form.w;
        pigment=tint;
        pigment.a*=exp(-pow(max(0.,-p.z)*.00085,2.))*smoothstep(.5,6.,-p.z);
        p.xy+=form.xy*position.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D field;
      varying vec4 pigment;
      varying vec2 st, sampleAt;
      varying float heat;
      void main(){
        float d=dot(st,st);
        if(d>1.) discard;
        float f=texture2D(field,sampleAt).r;
        float edge=clamp(1.-d+1.45*(f-.53),0.,1.);
        float opacity=smoothstep(.02,.74,edge)*(1.-smoothstep(.6,1.,d));
        vec3 rgb=pigment.rgb*(.44+f+.14*st.y);
        rgb+=vec3(.45,.53,.13)*heat*pow(edge,4.);
        gl_FragColor=vec4(rgb,opacity*pigment.a);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)
  const origin=new T.Vector3()
  let marker, birth, count
  function puff(x,y,z,w,h,spin,r,g,b,alpha,heat=0){
    offset.setXYZ(count,x,y,z)
    form.setXYZW(count,w,h,spin,heat)
    tint.setXYZW(count,r,g,b,alpha)
    count++
  }
  update.reset=()=>{
    marker=undefined
    mesh.visible=false
  }
  return update
  function update(model,unit,t,height,water,simTime){
    mesh.visible=false
    if(!model || !unit?.loss) {
      if(model) marker=undefined
      return 0
    }
    const key=unit.hit+':'+unit.loss
    if(marker!==key || t<birth){
      marker=key
      birth=t-(Number.isFinite(simTime-unit.hit)?Math.max(0,simTime-unit.hit):0)
    }
    const age=t-birth
    const scale=T.MathUtils.clamp((unit.length||100)/110,.56,1.8)
    const lost=unit.loss===2
    origin.set(0,7.8*scale,-.19*(unit.length||100))
    model.localToWorld(origin)
    const fade=water==null?1:T.MathUtils.smoothstep(origin.y-water,-1,3)
    if(!fade) return 0
    const strength=scale*(lost?1.4:1)
    mesh.position.copy(origin)
    count=0
    // Older billows rise into a crosswind. Their opacity vanishes before wrap.
    const steps=height<540?20:34
    for(let i=0;i<steps;i++){
      const u=(t*.103+i/steps)%1
      const phase=17*i+u*5
      const size=8+u*26, shade=.018+.13*u
      puff(strength*(u*u*34+Math.sin(phase)*size*.18),
        strength*(5+u*54),strength*(u*u*14+Math.cos(phase)*size*.19),
        strength*size,strength*size*1.15,phase,shade,shade*.96,shade*.91,
        fade*.86*(1-u*u)*T.MathUtils.smoothstep(age-u*9.7,-.6,0))
    }
    for(let i=0;i<18;i++){
      const u=(t*1.27+i/18)%1, phase=i*7.9+u
      const size=strength*(1-u*.62)
      puff(size*(Math.cos(phase)*2+u*4),strength*(1+u*9),
        size*5.8*Math.sin(phase),size*5,size*10,phase+u*2,
        1,.072+.12*(1-u),.003,fade*(1-u*u),1-u)
    }
    // Brief expanding incandescent core and arcing spray.
    const flash=Math.exp(-age*4)
    if(age<2.4){
      const r=strength*(8+age*26)
      puff(0,2,0,r,r,age*4,1,.65,.24,flash*fade,1)
      for(let i=0;i<24;i++){
        const v=10+i%7*2, a=i*2.4
        const y=age*(v-age*10)
        if(y>0)puff(Math.sin(a)*age*v,y,Math.cos(a)*age*v,1.4,4,a,
          .74,.82,.8,fade*(1-age/2.4)*.72)
      }
    }
    geometry.instanceCount=count
    offset.needsUpdate=form.needsUpdate=tint.needsUpdate=true
    mesh.visible=true
    return flash*fade
  }
}
