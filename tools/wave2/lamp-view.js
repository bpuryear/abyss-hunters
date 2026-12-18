// Standalone viewing conditions for the five existing 1943 lamp stations.
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {navalModel} from '../../models/naval.js'
import {signalLights} from '../../models/signal-light.js'

const {hz,lengths}=MIST_TABLE
const get=id=>document.getElementById(id)
const canvas=get('view'),renderer=new T.WebGLRenderer({canvas,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.06,1000)
const orbit=new OrbitControls(camera,canvas)
orbit.enablePan=false
orbit.minDistance=1.3
orbit.maxDistance=300
const sky=new T.HemisphereLight(),key=new T.DirectionalLight()
scene.add(sky,key,key.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
key.castShadow=true
key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:1,far:120})
key.shadow.camera.updateProjectionMatrix()
key.shadow.normalBias=.009
key.shadow.bias=-.00006

// Distant horizon for the turntable. Keep it level in world space when
// orbiting above the bridge. No texture downloads or background animation.
const horizon=new T.Mesh(new T.SphereGeometry(520,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{day:{value:0}},
  vertexShader:`
    varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec3 ray;
    uniform float day;
    float hash(vec2 p){
      vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));
      r+=dot(r,r.yzx+33.33);
      return fract((r.x+r.y)*r.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 v=normalize(ray);
      float h=v.y+.009;
      vec3 cloud=mix(vec3(.54,.51,.50),vec3(.85,.88,.87),day);
      vec3 col;
      if(h>0.){
        vec2 p=4.*v.xz/(h+.13);
        float vapour=.55*noise(p)+.28*noise(2.3*p)+.17*noise(5.7*p);
        vec3 above=mix(vec3(.073,.14,.245),vec3(.43,.61,.72),day);
        col=mix(cloud,above,1.-exp(-7.*h));
        col+=vec3(.8,.85,.92)*(vapour-.55)*smoothstep(0.,.05,h)*.16;
      }else{
        vec2 p=v.xz*vec2(9.,21.)/(.03-h);
        float wave=.62*noise(p)+.38*noise(2.3*p);
        vec3 sea=mix(vec3(.064,.135,.192),vec3(.19,.33,.42),day);
        col=sea+vec3(.63,.77,.84)*(.155*wave*wave+.092*exp(8.*h));
        col=mix(col,cloud,.63*exp(33.*h));
      }
      gl_FragColor=vec4(col,1.);
    }`
}))
horizon.renderOrder=-1
scene.add(horizon)

// A soft, tapered slice of haze. The cone follows local +Z on the same
// head as the game optics. Fade the near lip, grazing edges and far end.
function mist(){
  const shape=new T.CylinderGeometry(.655,.315,10,48,1,true).rotateX(Math.PI/2).translate(0,0,5)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{reach:{value:10}},
    vertexShader:`
      varying vec3 local,eye,radial;
      void main(){
        local=position;
        eye=(modelViewMatrix*vec4(position,1.)).xyz;
        radial=normalMatrix*vec3(position.xy,0.);
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying vec3 local,eye,radial;
      uniform float reach;
      void main(){
        float edge=max(0.,dot(normalize(radial),normalize(-eye)));
        float d=local.z;
        float fade=(1.-smoothstep(.12*reach,reach,d))*smoothstep(.015,.19,d);
        float amount=.42*pow(edge,1.24)*fade/(1.+.18*d);
        gl_FragColor=vec4(1.,.925,.77,amount);
      }`
  })
  const cone=new T.Mesh(shape,material)
  cone.position.z=.116
  return cone
}

const ship=get('ship'),play=get('play'),lamp=get('lamp'),clock=get('clock')
const display=signalLights(),ships=new Map()
let model,index,root,cones,day,lit=true,time=+clock.value,playing=false,dirty=true,previous
function center(){
  const {base,joint,side}=root.userData.lamps[index]
  orbit.target.fromArray(base).add(new T.Vector3(...joint))
  orbit.target.y-=.13
  if(side)camera.position.set(3.85*side,1.04,4.88)
  else camera.position.set(5.85,.86,1.9)
  camera.position.add(orbit.target)
  key.target.position.copy(orbit.target)
  key.position.copy(orbit.target).add(new T.Vector3(28,21,-22))
  orbit.update()
  dirty=true
}
function change(){
  if(root)scene.remove(root)
  const [id,n]=ship.value.split('-')
  model=id
  index=+n
  if(!ships.has(model)){
    const hull=navalModel({model})
    const mesh=hull.children[0]
    mesh.castShadow=mesh.receiveShadow=true
    ships.set(model,hull)
  }
  root=ships.get(model)
  scene.add(root)
  display(root)
  cones=root.getObjectsByProperty('name','Signal lens').slice(0,root.userData.lamps.length).map(lens=>{
    if(!lens.children.length)lens.add(mist())
    return lens.children[0]
  })
  center()
}
function weather(){
  day=get('sky').selectedIndex===1
  horizon.material.uniforms.day.value=Number(day)
  sky.color.set(day?0xe2f3ff:0x93b9eb)
  sky.groundColor.set(day?0xa39985:0x687581)
  sky.intensity=day?1.6:.85
  key.color.set(day?0xfff2df:0xffd8b5)
  key.intensity=day?2.45:.78
  scene.fog=new T.FogExp2(day?0xacb9be:0x495768,.018)
  dirty=true
}
function toggle(on){
  playing=on
  play.textContent=on?'Pause':'Play'
}
function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  camera.aspect=w/h
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(16*Math.PI/180)/Math.min(1,w/h)))
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(w,h,false)
  dirty=true
}
orbit.addEventListener('change',()=>{dirty=true})
ship.onchange=change
get('home').onclick=center
get('sky').onchange=weather
lamp.onclick=()=>{
  lit=!lit
  lamp.textContent=lit?'Lamp on':'Lamp off'
  lamp.setAttribute('aria-pressed',String(lit))
  dirty=true
}
play.onclick=()=>toggle(!playing)
clock.oninput=()=>{toggle(false);time=+clock.value;dirty=true}
new ResizeObserver(resize).observe(canvas)
weather()
change()
resize()
renderer.setAnimationLoop(now=>{
  if(playing){
    time=(time+Math.min(.1,(now-(previous??now))/1000))%12
    clock.value=time
    dirty=true
  }
  previous=now
  if(!dirty)return
  dirty=false
  get('read').textContent=time.toFixed(2)+' s'
  root.userData.animateDeck(time,0,false,true,false)
  root.userData.animate?.(time)
  display(root)
  root.getObjectByName('Shuttered projectors').visible=lit
  cones.forEach((cone,i)=>{
    cone.visible=!day
    const a=lengths[model][i],frame=time*hz,n=Math.floor(frame)
    const sample=k=>a[(n+k+a.length)%a.length]
    const limit=k=>Math.min(sample(k-1),sample(k),sample(k+1))
    cone.material.uniforms.reach.value=T.MathUtils.lerp(limit(0),limit(1),frame-n)
  })
  horizon.position.copy(camera.position)
  renderer.render(scene,camera)
})
