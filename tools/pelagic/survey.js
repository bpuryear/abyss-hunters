import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode} from '../../models/packed.js'
import {frameAdvice} from './framing.js'
import {herring} from './shoal.js'
import {lightWater} from './water.js'

const stations=[
 {id:'minke',name:'Minke whale',latin:'Balaenoptera acutorostrata',length:8,height:1.86,speed:2.25,angle:-1.2,depth:12,
  note:'Trace the white band on the flipper and the pleats under the jaw. The flukes beat vertically.'},
 {id:'basking',name:'Basking shark',latin:'Cetorhinus maximus',length:6.8,height:2.18,speed:.95,angle:-.82,depth:9,
  note:'A wide open mouth and long gill slits give this plankton feeder its distinctive profile.'},
 {id:'mola',name:'Ocean sunfish',latin:'Mola mola',length:1.65,height:2.19,speed:.5,angle:-1.36,depth:6,
  note:'Look for the tall fins above and below the body. A scalloped edge replaces the familiar fish tail.'},
 {id:'bluefin',name:'Atlantic bluefin',latin:'Thunnus thynnus',length:2.35,height:.89,speed:1.85,angle:-1.38,depth:10,
  note:'A narrow base to the tail, a crescent fin and small finlets distinguish the bluefin.'}
]
const $=id=>document.getElementById(id)
const gl=$('sea'),query=new URLSearchParams(location.search)
const {sin,cos,PI}=Math
const clamp=T.MathUtils.clamp
async function begin(){
 const renderer=new T.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(1.4,devicePixelRatio))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.22
 const view=new T.PerspectiveCamera(42,1,.04,220)
 const scene=new T.Scene(),ocean=lightWater(scene)
 const schools=herring(scene)
 const loader=new GLTFLoader(),models=JSON.parse($('models').textContent)
 $('models').remove()
 const animals=await Promise.all(stations.map(async meta=>{
   const gltf=await loader.parseAsync(gunzipSync(decode(models[meta.id])).buffer,'')
   const group=new T.Group(),swimmers=[]
   // Stagger the school in depth, time and height. Each skeleton owns its clip.
   const school=meta.id==='bluefin'?[[0,0,0,1],[5.25,2.18,2.65,.85],[6.8,-1.36,.15,.88],[9,-1.63,4.9,.85]]:[[0,0,0,1]]
   for(const [x,y,z,scale] of school){
     const obj=swimmers.length?clone(gltf.scene):gltf.scene
     obj.scale.setScalar(scale)
     obj.traverse(part=>{
       if(!part.isMesh)return
       part.frustumCulled=false
       ocean.finish(part.material)
     })
     group.add(obj)
     const mixer=new T.AnimationMixer(obj)
     mixer.clipAction(gltf.animations[0]).play()
     swimmers.push({obj,x,y,z,mixer,scale})
   }
   group.visible=false
   scene.add(group)
   return {...meta,group,swimmers}
 }))
 const book=new Map(),pointers=new Map(),focus=new T.Vector3()
 let station=0,yaw,pitch,zoom,t=1.12,paused=query.has('still'),last=performance.now(),dirty=true,range
 let messageTimer,audio,roll=0,ready=false
 const notify=message=>{
   clearTimeout(messageTimer)
   $('notice').textContent=message
   $('notice').hidden=false
   messageTimer=setTimeout(()=>$('notice').hidden=true,2400)
 }
 function frame(){
   zoom=1
   pitch=[-.18,-.06,-.17,-.09][station]
   yaw=animals[station].angle
   dirty=true
 }
 function visit(index){
   station=(index+animals.length)%animals.length
   const a=animals[station]
   for(const entry of animals)entry.group.visible=a===entry
   $('name').textContent=a.name
   $('latin').textContent=a.latin
   $('index').textContent='Station 0'+(station+1)+'   /   '+a.length+' m'
   $('notice').hidden=true
   frame()
 }
 function resize(){
   view.aspect=innerWidth/innerHeight
   view.updateProjectionMatrix()
   renderer.setSize(innerWidth,innerHeight,false)
   dirty=true
 }
 function render(){
   const a=animals[station]
   const r=46+a.speed*12,turn=t*a.speed/r
   a.group.position.set(r*(cos(turn)-1),.12*sin(.46*t),-r*sin(turn))
   a.group.rotation.set(.018*cos(t*.46),turn,.033*sin(.62*t),'YXZ')
   for(const {obj,x,y,z,mixer,scale} of a.swimmers){
     obj.position.set(x,y+.16*sin(x+t*.78)*x/6,z+.4*sin(x+.36*t)*x/6)
     mixer.setTime(t/scale+1.421*x)
   }
   const f=2*Math.tan(view.fov*PI/360)
   const distance=Math.max(a.length/(.66*f*view.aspect),a.height/((station===2?.61:.49)*f),a.length*.7)
   range=distance/zoom
   const orbit=yaw+turn
   focus.copy(a.group.position)
   view.position.set(sin(orbit)*cos(pitch),sin(pitch),-cos(orbit)*cos(pitch)).multiplyScalar(range).add(focus)
   // Stay submerged even on a vertical phone or at the widest framing.
   view.position.y=Math.min(a.depth-1.8,view.position.y)
   view.lookAt(focus)
   view.rotateX(-.018)
   view.rotateY(-.034*f*view.aspect*sin(yaw))
   ocean.update(t,a.depth,station)
   schools(t,station,view)
   renderer.render(scene,view)
   const advice=frameAdvice(station,roll,yaw,pitch,zoom)
   ready=!advice
   const state=advice|| (book.has(station)?'Recorded · Retake':'Ready to photograph')
   if($('state').textContent!==state)$('state').textContent=state
   $('state').style.color=ready?'#a7f0d6':'#f5c785'
   $('range').textContent=view.position.distanceTo(focus).toFixed(1)+' m away'
   dirty=false
 }
 function refresh(){
   $('saved').textContent=book.size+' / 4'
   $('save').disabled=!book.size
   $('task').textContent=book.size===4?'Survey complete':roll?'Field marks · Follow the framing hints':'Photograph all four species'
   dirty=true
 }
 function photograph(){
   if(!$('book').hidden)return
   render()
   if(!ready){notify($('state').textContent);return}
   const copy=new Image()
   copy.src=gl.toDataURL('image/jpeg',.95)
   copy.alt=animals[station].name
   book.set(station,copy)
   refresh()
   if(audio?.state==='running'){
     const len=Math.floor(audio.sampleRate*.09)
     const b=audio.createBuffer(1,len,audio.sampleRate)
     const d=b.getChannelData(0)
     for(let i=0;i<len;i++)d[i]=.17*(Math.random()-.5)*Math.exp(-i/350)
     const s=audio.createBufferSource()
     s.buffer=b;s.connect(audio.destination);s.start()
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('flash').animate([{opacity:.65},{opacity:0}],170)
   notify(animals[station].name+' recorded')
   if(book.size===4)openBook()
 }
 function closeBook(){
   $('book').hidden=true
   document.querySelector('main').inert=false
   gl.inert=false
   gl.focus({preventScroll:true})
   dirty=true
 }
 function openBook(){
   document.body.classList.remove('clear')
   $('again').hidden=book.size!==4
   $('title').textContent=book.size===4?'Survey complete':'Field photographs'
   $('detail').textContent='Roll '+String(roll+1).padStart(2,'0')+' · '+book.size+' of 4 recorded. Select a subject to revisit it. Save your sheet before returning to port.'
   $('grid').replaceChildren()
   animals.forEach((a,i)=>{
     const button=document.createElement('button')
     button.className='card'
     const empty=document.createElement('span')
     empty.className='empty';empty.textContent='Not recorded'
     const copy=document.createElement('span')
     copy.className='copy'
     copy.innerHTML='<small>0'+(i+1)+' · '+a.length+' m</small><span class="name">'+a.name+'</span><span class="desc">'+a.note+'</span>'
     button.append(book.get(i)??empty,copy)
     button.onclick=()=>{closeBook();visit(i)}
     $('grid').append(button)
   })
   document.querySelector('main').inert=true
   gl.inert=true
   $('book').hidden=false
   $('resume').focus()
 }
 $('save').onclick=async()=>{
   const entries=[...book]
   await Promise.all(entries.map(([,image])=>image.decode()))
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   canvas.width=2400;canvas.height=1760
   ctx.fillStyle='#051a26';ctx.fillRect(0,0,2400,1760)
   ctx.fillStyle='#efce92';ctx.font='32px Chart';ctx.fillText('PROJECT ABYSS   /   PELAGIC SURVEY                                     N ATLANTIC · SUMMER 1987',80,80)
   for(const [i,image] of entries){
     const x=80+i%2*1140,y=144+Math.floor(i/2)*780
     // The logbook resizes thumbnails as the screen rotates. Fit the photo itself.
     const scale=Math.min(1100/image.naturalWidth,660/image.naturalHeight)
     const w=image.naturalWidth*scale,h=image.naturalHeight*scale
     ctx.drawImage(image,x+(1100-w)/2,y+(660-h)/2,w,h)
     ctx.fillStyle='#dce8df';ctx.font='34px Deck'
     ctx.fillText('0'+(i+1)+'   '+animals[i].name,x,y+726)
   }
   const link=document.createElement('a')
   link.download='Pelagic-survey-'+(roll+1)+'.jpg'
   link.href=canvas.toDataURL('image/jpeg',.95)
   link.click()
 }
 $('again').onclick=()=>{roll++;book.clear();refresh();closeBook();visit(0)}
 $('log').onclick=openBook
 $('resume').onclick=closeBook
 $('port').hidden=parent===window
 function leave(){parent.postMessage('leave-survey','*')}
 $('port').onclick=leave
 $('audio').onclick=async()=>{
   audio??=new AudioContext()
   if(audio.state==='running'&&$('audio').textContent==='Sound on')await audio.suspend()
   else await audio.resume()
   $('audio').textContent=audio.state==='running'?'Sound on':'Sound off'
 }
 function pause(value){
   paused=value
   $('pause').textContent=paused?'Resume':'Pause'
 }
 $('pause').onclick=()=>pause(!paused)
 $('shutter').onclick=photograph
 $('prev').onclick=()=>visit(station-1)
 $('next').onclick=()=>visit(station+1)
 $('reset').onclick=frame
 function adjust(multiplier){zoom=clamp(zoom*multiplier,.55,2.2);dirty=true}
 $('in').onclick=()=>adjust(1.14)
 $('out').onclick=()=>adjust(1/1.14)
 gl.onwheel=e=>{e.preventDefault();adjust(Math.exp(-e.deltaY*.001))}
 gl.onpointerdown=e=>{gl.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])}
 gl.onlostpointercapture=e=>pointers.delete(e.pointerId)
 const pinch=()=>{
   const [a,b]=pointers.values()
   return Math.hypot(a[0]-b[0],a[1]-b[1])
 }
 gl.onpointermove=e=>{
   const p=pointers.get(e.pointerId)
   if(!p)return
   if(pointers.size>1){
     const d=pinch()
     pointers.set(e.pointerId,[e.clientX,e.clientY])
     if(d>0)adjust(pinch()/d)
   }else{
     yaw+=(e.clientX-p[0])*.006
     pitch=clamp(pitch+(e.clientY-p[1])*.006,-1.15,1.15)
     pointers.set(e.pointerId,[e.clientX,e.clientY])
     dirty=true
   }
 }
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   if(!$('book').hidden){if(e.key==='Escape')closeBook();return}
   if(e.key==='Escape'&&parent!==window){leave();return}
   if(e.target.closest('button')&&(e.code==='Space'||e.key==='Enter'))return
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)pause(!paused)}
   if(e.key==='Enter'){e.preventDefault();if(!e.repeat)photograph()}
   if(e.key==='ArrowRight')visit(station+1)
   if(e.key==='ArrowLeft')visit(station-1)
   const key=e.key.toLowerCase()
   if(key==='h')document.body.classList.toggle('clear')
   if(e.key==='+'||e.key==='=')adjust(1.12)
   if(e.key==='-')adjust(1/1.12)
   if(e.key==='0')frame()
   if(['a','d','w','s'].includes(key)){
     yaw+=key==='a'?-.05:key==='d'?.05:0
     pitch=clamp(pitch+(key==='w'?-.06:key==='s'?.06:0),-1.15,1.15)
     dirty=true
   }
 })
 window.addEventListener('resize',resize)
 visit(0);refresh();resize();pause(paused)
 await document.fonts.ready
 render()
 $('load').hidden=true
 document.body.dataset.ready='yes'
 if(query.has('review'))window.survey=(index,time,angle,elev,factor=1)=>{
   visit(index);pause(true);t=time;yaw=angle??yaw;pitch=elev??pitch;zoom=factor;render()
   return {...renderer.info.render,range}
 }
 function animate(now){
   if(!paused&&$('book').hidden){
     t+=Math.min(.12,Math.max(0,now-last)/1000)
     dirty=true
   }
   last=now
   if(dirty)render()
   requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
begin().catch(error=>{console.error(error);$('progress').textContent='Camera unavailable. Check WebGL 2 and reload.'})
