import * as T from 'three'

const radius=16, cells=16, stride=cells+1
const mist=96, drops=384
const flat=()=>0

// Break up the advancing crests at three scales. Advect in Cartesian
// coordinates so there is no UV seam through the wash.
const foamShader=`
uniform float t,power;
varying vec2 sea;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noiseAt(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  float r=length(sea);
  vec2 dir=sea/max(r,.1);
  float swell=noiseAt(sea*.43+vec2(.24*t,-.17*t))-.5;
  float d=r+swell*1.9;
  // Crossfade two outward flows before either one resets.
  float a=fract(t*.75),b=fract(a+.5);
  float grain=mix(noiseAt((sea-dir*a*4.)*3.),
                  noiseAt((sea-dir*b*4.)*3.),abs(2.*a-1.));
  float froth=.63*grain+.37*noiseAt(sea*11.+swell);
  float ridge=1.-smoothstep(.1,3.9,abs(d-7.95));
  float field=smoothstep(2.,6.,r)*(1.-smoothstep(9.,15.9,r));
  float phase=4.2*d-9.*t+1.4*grain;
  float wave=smoothstep(.48,1.,cos(phase))*(1.-smoothstep(1.,4.,fwidth(phase)));
  float cover=smoothstep(.40,.77,froth+.23*swell+.16*wave);
  float opacity=field*(.045+.19*wave+.58*ridge)*(.16+.84*cover);
  gl_FragColor=vec4(mix(vec3(.42,.68,.71),vec3(.88,.95,.93),cover),power*opacity);
}`

// The first cards carry broad sheets of spindrift. Economy trims the
// indexed draw before the smaller ballistic droplets.
function sprayCards(random){
  const geometry=new T.BufferGeometry()
  const corner=[],indices=[],seeds=[]
  for(let i=0;i<mist+drops;i++){
    const theta=i*2.399963+random()*.19
    seeds.push({x:Math.cos(theta),z:Math.sin(theta),start:5.3+random()*3.1,
      travel:4+random()*3,phase:random(),rate:.76+random()*.59,
      lift:.35+random()*1.2,size:.65+random()*.45})
    const k=i*4
    corner.push(-1,-1,1,-1,1,1,-1,1)
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  geometry.setIndex(indices)
  const position=new T.BufferAttribute(new Float32Array(seeds.length*12),3).setUsage(T.DynamicDrawUsage)
  const plume=new T.BufferAttribute(new Float32Array(seeds.length*12),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',position)
  geometry.setAttribute('plume',plume)
  geometry.setAttribute('corner',new T.Float32BufferAttribute(corner,2))
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec2 corner;
      attribute vec3 plume;
      varying vec2 uvCard;
      varying float alpha;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.xy+=corner*plume.xy;
        uvCard=corner;
        alpha=plume.z;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 uvCard;
      varying float alpha;
      void main(){
        float fade=max(0.,1.-dot(uvCard,uvCard));
        gl_FragColor=vec4(.84,.93,.94,alpha*fade*fade);
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Kite spindrift'
  mesh.renderOrder=3
  mesh.frustumCulled=false
  return {mesh,seeds,position,plume}
}

// Sample the same two triangles as PlaneGeometry at the particle root.
function heightAt(grid,x,z){
  const u=(x+radius)*cells/(2*radius),v=(z+radius)*cells/(2*radius)
  const i=Math.floor(u),j=Math.floor(v),k=j*stride+i
  const a=u-i,b=v-j
  const left=grid.getY(k+stride),right=grid.getY(k+1)
  return a+b<=1 ? grid.getY(k)*(1-a-b)+a*right+b*left
    : grid.getY(k+stride+1)*(a+b-1)+(1-a)*left+(1-b)*right
}

// Attach independently at mean sea level. All offsets and heights are
// local metres, Y up. The host owns the strength envelope after departure.
export function kiteWash(){
  const group=new T.Group()
  group.name='Kite rotor wash'
  group.visible=false
  const geometry=new T.PlaneGeometry(2*radius,2*radius,cells,cells).rotateX(-Math.PI/2)
  const grid=geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  const uniforms={t:{value:0},power:{value:0}}
  const foam=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 sea;
      void main(){
        sea=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:foamShader
  }))
  foam.name='Kite surface foam'
  foam.renderOrder=2
  foam.frustumCulled=false
  let seed=601
  const spray=sprayCards(()=>((seed=seed*16807%2147483647)/2147483647))
  group.add(foam,spray.mesh)
  group.userData.sample=(seconds,strength,near,surfaceHeight=flat)=>{
    group.visible=strength>0
    if(!group.visible)return
    uniforms.t.value=seconds
    uniforms.power.value=strength
    for(let k=0;k<grid.count;k++)
      grid.setY(k,surfaceHeight(grid.getX(k),grid.getZ(k))+.13)
    grid.needsUpdate=true
    const count=near?mist+drops:mist
    spray.mesh.geometry.setDrawRange(0,count*6)
    for(let i=0;i<count;i++){
      const p=spray.seeds[i],fine=i>=mist
      const clock=seconds*p.rate*(fine?1.55:1)+p.phase
      const age=clock-Math.floor(clock),arc=4*age*(1-age)
      const r=p.start+p.travel*age,x=r*p.x,z=r*p.z
      const y=heightAt(grid,x,z)+arc*p.lift*strength*(fine?1:.65)
      const size=p.size*(fine?.065:1.2+1.6*age)
      const opacity=strength*arc*(1-age)*(fine?.91:.25)
      for(let k=i*4;k<i*4+4;k++){
        spray.position.setXYZ(k,x,y,z)
        spray.plume.setXYZ(k,size,size*(fine?1.35:.52),opacity)
      }
    }
    spray.position.needsUpdate=spray.plume.needsUpdate=true
  }
  return group
}
