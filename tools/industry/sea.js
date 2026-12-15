import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {finish as paintSurface} from './finish.js'
import {decode} from '../../models/packed.js'
import {floatPose} from '../../float.js'
import {scenery} from '../atlantic/water.js'
import {launch,stations as rigs,strait,ice,rad,start,guide,advance,transfer} from './run.js'

const $=id=>document.getElementById(id),canvas=$('world'),chart=$('radar').getContext('2d')
const data=JSON.parse($('ships').textContent),loader=new GLTFLoader()
const q=new URLSearchParams(location.search)
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(1.35,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.032,550)
scene.fog=new T.FogExp2(0x94acb8,.019)
const routes=data.berg?[ice,strait,rigs]:data.sundby?[strait,rigs]:[rigs]
const routeName=stops=>stops===ice?'Ice margin':stops===strait?'Strait':'Offshore'
const nextRoute=()=>routes[(routes.indexOf(stations)+1)%routes.length]
let stations=routes[0]
const sea=scenery(scene,rigs,data.sundby?strait:null,data.berg?ice:null)
const sky=new T.HemisphereLight(0xf1fbff,0xa5b8c9,1.66)
const sun=new T.DirectionalLight(0xffdfb8,2.35)
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
sun.shadow.bias=-.00024
sun.shadow.normalBias=.008
scene.add(sky,sun,sun.target)
const cache=new Map(),buttons=[],keys=new Set()
let list=[launch,...stations],models=[]
const target=new T.Vector3()
let s=start(stations),selected=0,paused=q.has('still'),hidden=false,orbit=0,tilt=0,zoom=1,drag
let stamp=0,toastTimer,pace=1
const rigViews=[
 // Orbit azimuth, elevation, distance and target height in metres.
 [.84,.20,34,4.8],[-.98,.12,155,32],[1.04,.20,105,21],[-1.07,.14,36,8],[1.21,.195,109,13]
]
const coastViews=[rigViews[0],[-.78,.105,78,12.6],[1.04,.122,74,6.5],[-1.52,.123,45,5.5],[.95,.129,93,8.5]]
const iceViews=[
 [.54,.2,34,4.8],[1.18,.129,65,7.2],[.87,.137,96,11],
 [-1.8,.14,74,9],[-1.98,.28,32,1.1],[2.11,.143,130,11]
]
// Amber bloom follows the two opposed faces of the exported rotating optic.
function beacon(body,duration){
  const size=96,canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48)
  for(const [r,alpha] of [[0,1],[.09,.97],[.17,.45],[.38,.12],[1,0]]){
    fade.addColorStop(r,'rgba(255,225,156,'+alpha+')')
  }
  ctx.fillStyle=fade
  ctx.fillRect(0,0,size,size)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,
    transparent:true,depthWrite:false,depthTest:false,fog:false}))
  sprite.position.set(0,24.91,0)
  sprite.scale.setScalar(12)
  body.add(sprite)
  const ray=new T.Vector3()
  return t=>{
    const angle=2*Math.PI*t/duration
    sprite.getWorldPosition(ray).sub(camera.position)
    const distance=ray.length()
    ray.normalize()
    const align=Math.abs(ray.x*Math.cos(angle)-ray.z*Math.sin(angle))
    sprite.material.opacity=(.07+.93*Math.pow(align,46))*Math.exp(-distance*.02)
  }
}
const compass=a=>String((Math.round(a/rad)%360+360)%360).padStart(3,'0')+'°'
const clamp=T.MathUtils.clamp
function toast(text){
  $('message').textContent=text
  $('message').hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('message').hidden=true,2600)
}
function plot(nav){
  const c=chart
  c.clearRect(0,0,480,480)
  c.save()
  c.translate(240,240)
  c.fillStyle='#041926cf'
  c.beginPath();c.arc(0,0,240,0,Math.PI*2);c.fill();c.clip()
  const line=(x,z,u,v,color,width=2)=>{
    c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  c.font='23px monospace';c.textAlign='center'
  c.fillStyle='#f1e2c2';c.fillText('N',0,-207)
  const scale=Math.min(1.16,201/Math.max(1,Math.hypot(s.x,s.z-23)))
  c.scale(scale,scale)
  c.translate(0,-23)
  for(let i=-300;i<=300;i+=50){
    line(i,-300,i,300,'#87bcc628',1)
    line(-300,i,300,i,'#87bcc628',1)
  }
  for(const [i,a] of stations.entries()){
    c.save();c.translate(a.x,a.z);c.rotate(a.bearing*rad)
    c.fillStyle=i===s.step?'#ffcb79':'#88a6ac'
    c.fillRect(-a.w,-a.l,2*a.w,2*a.l)
    c.restore()
    const [x,z]=a.gate
    c.fillStyle=i<s.step?'#8cd6bb':i===s.step?'#ffcb79':'#bbd3da'
    c.fillText(String(i+1),x,z+7)
  }
  if(nav){
    const [x,z]=nav.site.gate
    c.beginPath();c.arc(x,z,nav.site.range+3,0,Math.PI*2)
    c.strokeStyle='#ffca79';c.lineWidth=2;c.stroke()
    c.setLineDash([4,5]);line(s.x,s.z,x,z,'#ffca79')
  }
  c.translate(s.x,s.z);c.rotate(s.heading)
  c.beginPath();c.moveTo(0,-14);c.lineTo(9,10);c.lineTo(0,6);c.lineTo(-9,10);c.closePath()
  c.fillStyle='#a5fbf1';c.fill();c.restore()
}
function instruments(){
  const nav=guide(s)
  $('title').textContent=list[selected].name
  $('course').textContent=selected?list[selected].role:compass(s.heading)+'  ·  '+(s.speed*1.94384).toFixed(1)+' kn  ·  '+Math.round(s.throttle*100)+'% power'
  const total=String(stations.length).padStart(2,'0')
  $('mission').textContent=nav?'Stop 0'+(s.step+1)+' / '+total+'   ·   '+nav.site.name:'Watch complete   /   '+total+' of '+total
  $('task').textContent=nav?nav.site.task:'All hands accounted for'
  $('read').textContent=nav?(nav.ready?'On station  ·  Ready to transfer':nav.inside?'Slow below 2 kn  ·  X to stop':
    compass(nav.heading)+'  ·  '+Math.ceil(nav.distance)+' m  ·  '+(s.auto?'Auto helm':'Manual helm')):'Passage time  ·  '+Math.floor(s.time/60)+'m '+Math.floor(s.time%60)+'s'
  $('finish').disabled=!nav?.ready||paused
  $('auto').textContent=s.auto?'Take helm':'Steer to stop'
  $('auto').setAttribute('aria-pressed',s.auto)
  $('auto').disabled=!nav
  $('pause').textContent=paused?'Resume':'Pause'
  plot(nav)
}
function draw(){
  if(models.length!==list.length)return
  const t=s.time+1.8
  for(const [i,{body,mixer,size}] of models.entries()){
    const a=i?list[i]:s
    const yaw=i?-a.bearing*rad:-s.heading
    body.position.set(a.x*.1,0,a.z*.1)
    body.rotation.set(0,yaw,0,'YXZ')
    if(a.id!=='havlys'&&a.id!=='lyra'){
      const p=floatPose(a.x,a.z,yaw,size.z,size.x,t,.22)
      const damp=a.id==='berg'?.22:a.id==='valen'?.24:1
      body.position.y=p.heave*.1*damp
      body.rotation.x=p.pitch*damp
      body.rotation.z=p.roll*damp+(i?0:s.rate*s.speed*.021)
    }
    mixer.setTime(t)
  }
  const [base,pitch,d,h]=(stations===ice?iceViews:stations===strait?coastViews:rigViews)[selected]
  const focus=models[selected].body
  target.set(focus.position.x,h*.1,focus.position.z)
  const az=base+orbit+(selected?0:-s.heading)
  const elevation=clamp(pitch+tilt,-.22,1.49)
  const length=d*.1*zoom*Math.max(1,1.28/camera.aspect)
  camera.position.set(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation)).multiplyScalar(length).add(target)
  camera.position.y=Math.max(.26,camera.position.y)
  camera.lookAt(target)
  if(stations===strait)models[1].flash(t)
  // Keep the stern clear of the lower-left orders panel on short desktops.
  const inset=!hidden&&innerWidth>555&&(innerWidth<=1120||stations===ice&&selected)
  if(inset)camera.setViewOffset(innerWidth,innerHeight,-.056*innerWidth,.08*innerHeight,innerWidth,innerHeight)
  else if(camera.view?.enabled)camera.clearViewOffset()
  sun.target.position.copy(target)
  sun.position.copy(target).add(new T.Vector3(-12,18,-10))
  const r=(stations===ice?[1.65,4.1,5.1,4,1.85,6.7]:stations===strait?[1.65,3.6,4.2,3,5.2]:[1.65,8.5,5,2.4,6])[selected]
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:50})
  sun.shadow.camera.updateProjectionMatrix()
  sea(stations===ice?'ice':stations===strait?'strait':'ship',t,10,.24,.82,s,target)
  renderer.render(scene,camera)
  if(!hidden)instruments()
}
function select(i){
  selected=i;orbit=tilt=0;zoom=1
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  draw()
}
function toggle(){
  paused=!paused
  keys.clear()
  draw()
}
function showHud(){
  hidden=!hidden
  $('bridge').hidden=hidden
  draw()
}
function leave(){
  if(hidden)showHud()
  else if(parent!==window)parent.postMessage('end-offshore','*')
  else select(0)
}
function auto(){
  if(!guide(s))return
  s.auto=!s.auto
  keys.clear()
  if(s.auto){paused=false;select(0)}
  draw()
}
function finish(){
  if(paused)return
  if(transfer(s)){
    if(!guide(s))paused=true
    toast(s.step===stations.length?'Watch complete':'Transfer complete')
    draw()
  }else toast('Enter the marked circle below 2 knots')
}
function setPace(value){
  pace=value
  $('pace').textContent=pace+'×'
}
function reset(){s=start(stations);keys.clear();paused=false;setPace(1);select(0)}
function course(next){
  stations=next
  list=[launch,...stations]
  for(const {body} of models)scene.remove(body)
  models=list.map(({id})=>cache.get(id))
  for(const {body} of models)scene.add(body)
  scene.fog.color.setHex(stations===ice?0x9fb8c8:0x94acb8)
  $('serial').textContent=stations===rigs?'PROJECT ABYSS   /   1987':'ABYSS   /   '+routeName(stations).toUpperCase()+'   /   1987'
  $('route').textContent=routeName(nextRoute())+' >'
  $('tools').replaceChildren()
  buttons.length=0
  for(const [i,a] of list.entries()){
    const b=document.createElement('button')
    b.textContent=(i?i+' ':'')+a.name
    b.onclick=()=>select(i)
    $('tools').append(b)
    buttons.push(b)
  }
}
function bind(){
  $('route').hidden=routes.length===1
  $('route').onclick=()=>{
    course(nextRoute())
    reset()
    toast(routeName(stations)+' route started')
  }
  $('exit').hidden=parent===window
  $('pace').onclick=()=>setPace(pace===8?1:pace*2)
  for(const [id,action] of Object.entries({auto,finish,pause:toggle,hud:showHud,exit:leave,restart:reset}))$(id).onclick=action
  for(const button of document.querySelectorAll('[data-key]')){
    button.onpointerdown=e=>{
      button.setPointerCapture(e.pointerId)
      keys.add(button.dataset.key)
    }
    button.onlostpointercapture=()=>keys.delete(button.dataset.key)
  }
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    const k=e.key.toLowerCase()
    if(k===' ')e.preventDefault()
    if(e.repeat)return
    if('wasdx'.includes(k))keys.add(k)
    else if(/^[0-9]$/.test(k)&&+k<list.length)select(+k)
    else if(k===' ')toggle()
    else if(k==='f')finish()
    else if(k==='h')showHud()
    else if(k==='g')auto()
    else if(k==='t')$('pace').click()
    else if(k==='escape')leave()
  })
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  addEventListener('blur',()=>keys.clear())
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,orbit,tilt}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    orbit=drag.orbit-(e.clientX-drag.x)*.007
    tilt=drag.tilt+(e.clientY-drag.y)*.006
    if(paused)draw()
  }
  canvas.onlostpointercapture=()=>drag=null
  canvas.onwheel=e=>{zoom=clamp(zoom*Math.exp(e.deltaY*.001),.38,2.6);if(paused)draw()}
  canvas.ondblclick=()=>hidden?showHud():select(selected)
  addEventListener('resize',resize)
}
function resize(){
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  draw()
}
function frame(ts){
  let dt=Math.min(.25,(ts-stamp)/1000)*pace
  stamp=ts
  if(!paused){
    const input={turn:+keys.has('d')-keys.has('a'),power:+keys.has('w')-keys.has('s'),stop:keys.has('x')}
    const moving=s.speed
    while(dt>1e-7){
      const step=Math.min(1/60,dt)
      advance(s,step,input)
      dt-=step
    }
    if(s.limit&&moving)toast('Clearance limit  ·  Back away')
    draw()
  }
  requestAnimationFrame(frame)
}
async function load(){
  const observations={}
  for(const a of [launch,...routes.flat()]){
    const {scene:body,animations}=await loader.parseAsync(gunzipSync(decode(data[a.id])).buffer,'')
    const bounds=new T.Box3().setFromObject(body,true)
    const size=bounds.getSize(new T.Vector3())
    const mixer=new T.AnimationMixer(body)
    body.traverse(o=>{
      if(!o.isMesh)return
      o.castShadow=o.receiveShadow=true
      paintSurface(o.material)
    })
    for(const clip of animations)mixer.clipAction(clip).play()
    body.scale.setScalar(.1)
    const flash=a.id==='lyra'?beacon(body,animations[0].duration):null
    cache.set(a.id,{body,mixer,size,flash})
    observations[a.id]={min:bounds.min,max:bounds.max,durations:animations.map(c=>c.duration)}
  }
  course(stations)
  bind()
  resize()
  select(0)
  $('veil').hidden=true
  document.body.dataset.ready='true'
  if(q.has('review'))window.offshore={observations,sample(i,a,y,t,z=1){
    selected=i;orbit=a;tilt=y;s.time=t;zoom=z;draw()
    return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }}
  requestAnimationFrame(frame)
}
load().catch(e=>{$('veil').textContent='Unable to load offshore assets';console.error(e)})
