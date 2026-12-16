import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode} from '../../models/packed.js'
import {sea,height} from './sea.js'
import {populate} from './bank.js'

const $=s=>document.querySelector(s),canvas=$('canvas'),args=new URLSearchParams(location.search)
const {clamp,lerp}=T.MathUtils
async function dive(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:args.has('review')})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.25))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.18
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.07,260),world=sea(scene)
 const loader=new GLTFLoader(),assets={}
 const models=JSON.parse($('#data').textContent)
 $('#data').remove()
 await Promise.all(Object.entries(models).map(async ([id,base64])=>{
   const gltf=await loader.parseAsync(gunzipSync(decode(base64)).slice().buffer,'')
   gltf.size=new T.Box3().setFromObject(gltf.scene,true).getSize(new T.Vector3())
   gltf.scene.traverse(part=>{
     if(part.isMesh){
       part.receiveShadow=true
       part.castShadow=['asteria','dogfish','skate','seal','dolphin','wolffish','lobster'].includes(id)
       world.finish(part.material)
     }
   })
   assets[id]=gltf
 }))
 const bank=populate(scene,assets,world),sites=bank.sites
 const sub=assets.asteria.scene
 scene.add(sub)
 const rotors=['AsteriaRotorPort','AsteriaRotorStarboard'].map(name=>sub.getObjectByName(name))
 let rotorAngle=0
 const lamps=new T.Group()
 scene.add(lamps)
 const glow=new T.PointLight(0xffdd9f,2.5,5)
 glow.position.set(0,.24,-2.46)
 lamps.add(glow)
 for(const sign of [-1,1]){
   const spot=new T.SpotLight(0xffedc4,52,23,.56,.93,1.43)
   spot.position.set(.71*sign,-.37,-2.065)
   spot.target.position.set(1.35*sign,-2.24,-10)
   lamps.add(spot,spot.target)
   const bulb=new T.Mesh(new T.CircleGeometry(.061,20),new T.MeshBasicMaterial({color:0xfff2cc,toneMapped:false}))
   bulb.rotation.y=Math.PI
   bulb.position.copy(spot.position)
   lamps.add(bulb)
 }
 const studies=[
  ['Fishing vessel · 22 m',19.25,.19,-.06],['Columnar basalt',13,.18,.05],
  ['Plumose anemones',1.45,.49,.28],['Thornback ray',1.89,.87,.24],['Sugar kelp',3.8,.28,.14],
  ['White-beaked dolphin · 2.65 m',2.65,.14,1.96],['Grey seal · 1.85 m',1.86,.15,2.12],
  ['Lion’s mane · 66 cm bell',2.8,.09,1.86,-.74],['Atlantic wolffish · 1.18 m',1.24,.15,2.04],
  ['European lobster · 43 cm',.82,.63,2.08,.066,-.07]
 ]
 let studying=false
 const keys=new Set(),logged=new Set()
 let site=0,yaw=0,t=1.25,speed=0,lift=0,turn=0,paused=args.has('review'),cockpit=false,dirty=true
 let orbit=.48,tilt=.18,zoom=8.55,drag,timer,last=performance.now()
 const p=new T.Vector3(),look=new T.Vector3(),camOffset=new T.Vector3()
 function notify(msg){
   $('#toast').textContent=msg;$('#toast').hidden=false
   clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,3000)
 }
 function cameraMode(active){
   studying=active
   $('#readout').classList.toggle('studying',active)
   $('#readout').dataset.label=studies[site][0]
   $('#cam').textContent=active?'Return':cockpit?'Chase':'Bow cam'
   if(active){
     speed=turn=lift=0;keys.clear()
     const study=studies[site]
     zoom=study[1];tilt=study[2];orbit=study[3]
   }else{
     orbit=cockpit?0:.48;tilt=.19;zoom=8.55
   }
   dirty=true
 }
 function visit(index){
   cameraMode(false)
   site=(index+sites.length)%sites.length
   const a=sites[site]
   p.set(a.x,a.level+height(a.x,a.z+a.back),a.z+a.back)
   speed=turn=lift=yaw=0;orbit=site===0?.48:.35;tilt=.19;zoom=8.55
   $('h1').textContent=a.name
   $('#serial').textContent='Shelf dive   /   '+String(site+1).padStart(2,'0')+'  ·  '+String(sites.length).padStart(2,'0')
   $('#branch').hidden=sites.length<=5
   $('#branch').textContent=a.id?'Reef ↗':'Wildlife ↗'
   $('#toast').hidden=true
   dirty=true;keys.clear()
   render()
 }
 function resize(){
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
   renderer.setSize(innerWidth,innerHeight,false)
   dirty=true
 }
 function pause(){
   paused=!paused
   $('#pause').textContent=paused?'Resume':'Pause'
   keys.clear();dirty=true
 }
 function view(){
   if(studying){cameraMode(false);return}
   cockpit=!cockpit;$('#cam').textContent=cockpit?'Chase':'Bow cam'
   orbit=cockpit?0:.48;tilt=cockpit?.18:.19;dirty=true
 }
 function lampsOn(){
   lamps.visible=!lamps.visible;$('#light').classList.toggle('on',lamps.visible);dirty=true
 }
 function range(){
   const a=sites[site]
   return Math.hypot(p.x-a.x,p.z-a.z,p.y-a.y)
 }
 function record(){
   const a=sites[site]
   if(studying){visit(site+1);return}
   if(range()>a.range){notify('Move within '+a.range+' m to record this site.');return}
   logged.add(site);cameraMode(true)
   notify(logged.size===sites.length?'Survey complete · All sites recorded':a.name+' recorded in the dive log.')
 }
 const key=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 function advance(dt){
   t+=dt
   rotorAngle+=speed*dt*6.4
   speed=lerp(speed,key('w','s')*(keys.has('s')?2.3:3.6),1-Math.exp(-2.35*dt))
   lift=lerp(lift,key('e','q')*1.7,1-Math.exp(-2.8*dt))
   turn=lerp(turn,key('d','a')*.74,1-Math.exp(-3.5*dt))
   yaw+=turn*dt
   const x=p.x+Math.sin(yaw)*speed*dt,z=p.z-Math.cos(yaw)*speed*dt
   const bottom=height(x,z)+1.92
   let clearance=bottom
   for(const b of bank.blocks){
     const dx=x-b.x,dz=z-b.z
     const side=Math.abs(b.c*dx-b.s*dz)-b.halfX,along=Math.abs(b.s*dx+b.c*dz)-b.halfZ
     if(Math.hypot(Math.max(0,side),Math.max(0,along))<2.34)clearance=Math.max(clearance,b.y+1.55)
   }
   if((p.y+.08<clearance&&clearance>bottom)||Math.hypot(x,z)>51){
     speed=0
     p.y=clamp(p.y+lift*dt,height(p.x,p.z)+1.92,14.5)
   }else p.set(x,clamp(p.y+lift*dt,clearance,14.5),z)
 }
 function show(selector,text){
   if($(selector).textContent!==text)$(selector).textContent=text
 }
 let previousLog=-1
 function hud(){
   const a=sites[site]
   const heading=((Math.round(yaw*180/Math.PI)%360)+360)%360
   show('#compass',String(heading).padStart(3,'0')+'° '+['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8])
   show('#depth',(24-p.y).toFixed(1)+' m')
   show('#speed',Math.abs(speed*1.94384).toFixed(1)+' kn')
   show('#alt',(p.y-height(p.x,p.z)-1.3).toFixed(1)+' m')
   show('#range',range().toFixed(1)+' m')
   show('#sample',studying?'Next site  →':range()>a.range?'Approach to '+a.range+' m':logged.has(site)?'Inspect again':'Log sighting  +')
   if(previousLog!==logged.size){
     previousLog=logged.size
     $('#log').innerHTML=sites.map((a,i)=>'<i class="'+(logged.has(i)?'done':'')+'"></i>').join('')+' &nbsp; '+logged.size+' / '+sites.length+' recorded'
   }
 }
 function render(){
   for(const rotor of rotors)rotor.rotation.z=rotorAngle
   sub.position.copy(p)
   sub.position.y+=.079*Math.sin(.91*t)
   sub.rotation.set(.015*Math.sin(.7*t)+lift*.082,-yaw,turn*-.17+.015*Math.sin(t*.82),'YXZ')
   lamps.position.copy(sub.position)
   lamps.quaternion.copy(sub.quaternion)
   const close=studying&&sites[site].id
   for(const light of lamps.children){
     if(light.isSpotLight)light.intensity=close?(close==='lobster'?12:24):52
   }
   bank.animate(t)
   sub.visible=!cockpit&&!studying
   if(studying){
     const a=sites[site]
     look.set(a.x,a.y+(site===2||site===4?height(a.x,a.z)-.13:0),a.z)
     if(site===3)look.copy(bank.subjects.skate.position)
     const animal=bank.subjects[a.id]
     if(animal){
       const [,,,,up=0,along=0]=studies[site]
       look.set(0,up,along).applyQuaternion(animal.quaternion).add(animal.position)
     }
     camera.position.setFromSphericalCoords(zoom*Math.max(1,1/camera.aspect),Math.PI/2-tilt,orbit+(animal?.rotation.y||0)).add(look)
     camera.position.y=clamp(camera.position.y,height(camera.position.x,camera.position.z)+.22,22)
     lamps.position.copy(camera.position)
     lamps.lookAt(look)
     lamps.rotateY(Math.PI)
     lamps.position.addScaledVector(look.clone().sub(camera.position).normalize(),-2.35)
   }else if(cockpit){
     camera.position.set(0,.38,-1.61).applyQuaternion(sub.quaternion).add(sub.position)
     look.setFromSphericalCoords(8,Math.PI/2+tilt,Math.PI-yaw+orbit).add(camera.position)
   }else{
     const d=zoom*Math.max(1,.99/camera.aspect)
     camOffset.setFromSphericalCoords(d,Math.PI/2-tilt,orbit-yaw)
     camera.position.copy(sub.position).add(camOffset)
     camera.position.y=clamp(camera.position.y,height(camera.position.x,camera.position.z)+.45,22)
     const lead=3.25*(1-T.MathUtils.smoothstep(Math.cos(orbit)*-1,-.89,-.05))
     look.set(Math.sin(yaw)*lead,.33,-Math.cos(yaw)*lead).add(sub.position)
   }
   camera.lookAt(look)
   world.step(t,studying?look:p);bank.cull(camera)
   renderer.render(scene,camera)
   hud();dirty=false
 }
 function photo(){
   render()
   canvas.toBlob(blob=>{
     if(!blob){notify('Image capture unavailable');return}
     const link=document.createElement('a')
     link.download='Abyss-'+sites[site].name.replaceAll(' ','-')+'.png'
     link.href=URL.createObjectURL(blob)
     link.click()
     setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   })
 }
 $('#photo').onclick=photo
 $('#branch').onclick=()=>visit(sites[site].id?0:5)
 $('#prev').onclick=()=>visit(site-1)
 $('#next').onclick=()=>visit(site+1)
 $('#light').onclick=lampsOn
 $('#cam').onclick=view
 $('#pause').onclick=pause
 $('#reset').onclick=()=>visit(site)
 $('#sample').onclick=record
 $('#port').hidden=parent===window
 $('#port').onclick=()=>parent.postMessage('end-dive','*')
 function clear(){keys.clear();drag=null}
 addEventListener('blur',clear)
 addEventListener('keydown',e=>{
   const k=e.key.toLowerCase()
   if(k===' ')e.preventDefault()
   if(e.repeat)return
   if(k==='escape'){if($('#chrome').hidden)$('#chrome').hidden=false;else if(parent===window)cameraMode(false);else $('#port').click()}
   if(k===' ')pause()
   if(k==='p')photo()
   if(k==='c')view()
   if(k==='l')lampsOn()
   if(k==='r')visit(site)
   if(k==='f')record()
   if(k==='h')$('#chrome').hidden=!$('#chrome').hidden
   if(k==='arrowright')visit(site+1)
   if(k==='arrowleft')visit(site-1)
   if(/^\d$/.test(k)&&(Number(k)||10)<=sites.length)visit((Number(k)||10)-1)
   if(studying&&/^[wasdqe]$/.test(k))cameraMode(false)
   keys.add(k)
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 for(const b of document.querySelectorAll('[data-key]')){
   b.onpointerdown=e=>{if(studying)cameraMode(false);b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
   b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
   if(!drag)return
   orbit-=(e.clientX-drag.clientX)*.006
   tilt=clamp(tilt+(e.clientY-drag.clientY)*.005,-.6,1.32)
   drag=e;dirty=true
 }
 canvas.onwheel=e=>{const base=studying?studies[site][1]:9;zoom=clamp(zoom*Math.exp(e.deltaY*.001),.48*base,2.4*base);dirty=true}
 addEventListener('resize',resize)
 resize();visit(0)
 if(paused)$('#pause').textContent='Resume'
 $('#boot').hidden=true
 document.body.dataset.ready='yes'
 if(args.has('review'))window.bank={
   visit,view,render,record,
   set(x,y,z,bearing=0,oblique=0,elevation=.18,d=8.55,inside=false){
     cockpit=inside;p.set(x,y,z);yaw=bearing;orbit=oblique;tilt=elevation;zoom=d;render()
   },
   stats:()=>({site,position:p.toArray(),speed,logged:logged.size,clock:t,range:range(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
   step(seconds){for(let i=0;i<Math.round(seconds*60);i++)advance(1/60);render()},
   frame(time,angle){t=time;orbit=angle;render();return canvas.toDataURL('image/jpeg',.95).split(',')[1]}
 }
 renderer.setAnimationLoop(now=>{
   const dt=clamp((now-last)/1000,0,.25)
   last=now
   if(!paused){
     const frames=Math.max(1,Math.ceil(dt*60))
     for(let i=0;i<frames;i++)advance(dt/frames)
     dirty=true
   }
   if(dirty)render()
 })
}
dive().catch(e=>{$('#boot').textContent='Survey unavailable · '+e.message;console.error(e);throw e})
