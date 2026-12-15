import {submergedWash} from './submerged-wash.js'
import * as T from 'three'
import {seaShader} from './float.js'
import {vesselFor} from './regions.js'

const lifetime=38,columns=25,capacity=450
const rad=Math.PI/180
const power=s=>T.MathUtils.smoothstep(s.speed,0,13)*(1-T.MathUtils.smoothstep(s.depth,1.7,9))
const vertexShader=`
uniform float storm,t,water;
attribute vec4 profile;
varying vec4 shape;
varying vec2 chart;
varying float range;
`+seaShader+`
void main(){
  vec3 p=position;
  p.y=water+sea(p.xz).x+.18+.08*storm;
  shape=profile;
  chart=worldWater(p.xz);
  range=distance(cameraPosition,p);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragmentShader=`
uniform float t,water;
uniform sampler2D field;
varying vec4 shape;
varying vec2 chart;
varying float range;
void main(){
  if(cameraPosition.y<=water)discard;
  float age=shape.z;
  vec2 uv=chart/256.;
  vec2 drift=t*vec2(.0012,-.0008);
  float surge=texture2D(field,uv*.34+drift).r;
  float ripple=texture2D(field,uv*.94-drift).r;
  float grit=texture2D(field,uv*3.6+drift).r;
  float side=abs(shape.x+(surge-.5)*(2.+age*3.)+ripple-.5);
  float edge=abs(side-shape.y);
  float curl=1.-smoothstep(.3,3.5+age*3.,edge);
  float churn=(1.-smoothstep(0.,shape.y+2.,side))*smoothstep(-.28,.04,age);
  float lace=.5*grit+.3*ripple+.2*surge;
  float cover=smoothstep(.42,.92,lace+.2*curl);
  float wash=.94*curl+.49*churn;
  float alpha=shape.w*wash*(.22+.84*cover)*(1.-smoothstep(135.,440.,range));
  gl_FragColor=vec4(mix(vec3(.48,.73,.74),vec3(.91,.97,.94),cover),min(.93,alpha));
}`

export function wakeTrail(scene,front={value:new T.Vector2()}){
  const history=[]
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(new Float32Array(columns*capacity*3),3).setUsage(T.DynamicDrawUsage)
  const profile=new T.BufferAttribute(new Float32Array(columns*capacity*4),4).setUsage(T.DynamicDrawUsage)
  const indices=[]
  for(let row=1;row<capacity;row++)for(let j=1;j<columns;j++){
    const k=row*columns+j
    indices.push(k-columns-1,k-columns,k-1,k-1,k-columns,k)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position',position)
  geometry.setAttribute('profile',profile)
  const bytes=new Uint8Array(256*256)
  let seed=21
  for(let i=0;i<bytes.length;i++)bytes[i]=(seed=seed*16807%2147483647)&255
  const noise=new T.DataTexture(bytes,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=true
  noise.needsUpdate=true
  const uniforms={front,field:{value:noise},storm:{value:0},t:{value:0},water:{value:0},seaFrame:{value:new T.Vector4()}}
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true
  }))
  mesh.name='Sable wake'
  mesh.frustumCulled=false
  scene.add(mesh)
  const wash=submergedWash(scene,history)
  function reset(){
    history.length=0
    wash.reset()
    mesh.visible=false
    geometry.setDrawRange(0,0)
  }
  reset()
  function sample(s){
    const last=history.at(-1)
    if(last){
      if(last.time===s.time)return
      if(s.time!==last.time+1||Math.hypot(last.x-s.x,last.y-s.y)>32)reset()
    }
    // Keep only public scalar snapshots, independent of future edits to s.
    history.push({time:s.time,x:s.x,y:s.y,angle:s.heading*rad,depth:s.depth,speed:s.speed,strength:power(s)})
    if(history.length>lifetime+1)history.shift()
  }
  function draw(s,t,eco=false,aboveWater=true){
    mesh.visible=false
    // The fragment shader discards this whole ribbon at or below water.
    // Keep sampling during the cut so resurfacing restores the latest trail.
    if(!aboveWater)return
    const strength=power(s)
    if(!strength&&!history.some(h=>h.strength&&s.time-h.time<lifetime))return
    const heading=(s.heading??0)*rad,cs=Math.cos(heading),sn=Math.sin(heading)
    uniforms.t.value=t
    uniforms.storm.value=s.storm??0
    uniforms.water.value=s.depth+2.3
    uniforms.seaFrame.value.set(s.x??0,-(s.y??0),cs,sn)
    const boat=vesselFor(s.battle?.c,'Sable')
    const length=boat?.length??105,beam=boat?.beam??10
    const stern=length*.39
    let rows=0
    function row(x,z,c,d,spread,age,p){
      const width=spread+6+Math.max(0,age)*4
      for(let j=0;j<columns;j++){
        const lateral=(j/12-1)*width,k=rows*columns+j
        position.setXYZ(k,x+c*lateral,0,z+d*lateral)
        profile.setXYZW(k,lateral,spread,age,p)
      }
      rows++
    }
    // Immediate foam along the hull always ends at the current stern.
    const n=eco?35:72
    for(let i=0;i<=n;i++){
      const f=i/n
      row(0,stern-(1-f)*length*.89,1,0,beam*(.14+.48*Math.min(1,f*6)-.07*f),
        f-1,strength*T.MathUtils.smoothstep(f,0,.12))
    }
    let px=0,pz=stern,pc=1,pd=0,pa=0,pp=strength,distance=0
    // Transform each old stern to the present hull frame. The most recent
    // tick may lie ahead of the interpolated renderer and is skipped.
    for(let i=history.length-1;i>=0;i--){
      const h=history[i],age=(s.time-h.time)/lifetime
      if(age<=0||age>1)continue
      const dx=h.x-s.x,dz=s.y-h.y
      const c=Math.cos(h.angle-heading),d=Math.sin(h.angle-heading)
      const x=dx*cs+dz*sn-stern*d,z=dz*cs-dx*sn+stern*c
      const len=Math.hypot(x-px,z-pz)
      const segments=Math.min(9,Math.max(1,Math.ceil(len/(eco?4:1.75))))
      const p=h.strength*(1-T.MathUtils.smoothstep(age,.06,1))
      for(let j=1;j<=segments;j++){
        const f=j/segments
        row(px+(x-px)*f,pz+(z-pz)*f,pc+(c-pc)*f,pd+(d-pd)*f,
          beam*.55+Math.min(17,(distance+len*f)*.072),pa+(age-pa)*f,pp+(p-pp)*f)
      }
      distance+=len
      px=x;pz=z;pc=c;pd=d;pa=age;pp=p
    }
    for(const attr of [position,profile]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,rows*columns*attr.itemSize)
      attr.needsUpdate=true
    }
    geometry.setDrawRange(0,(rows-1)*(columns-1)*6)
    mesh.visible=true
  }
  return {sample,draw,reset,underwater:wash.update}
}
