import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {floatPose} from '../../float.js'
import {habitats,assemble} from './habitats.js'
import {scenery} from './water.js'

const $=s=>document.querySelector(s), list=JSON.parse($('#assets').textContent), params=new URLSearchParams(location.search)
habitats(list)
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.035,500)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=1
controls.maxDistance=105
controls.maxTargetRadius=8
const water=scenery(scene), loader=new GLTFLoader()
const fill=new T.HemisphereLight(0xe9f6ff,0xbcc8d3,1.48)
const sun=new T.DirectionalLight(0xffebca,2.25),rim=new T.DirectionalLight(0x97ddff,1.6)
sun.position.set(-9,14,-6)
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.1,far:40})
sun.shadow.normalBias=.009
sun.shadow.bias=-.00024
rim.position.set(5,6,6)
scene.add(fill,sun,rim)
const pad=n=>String(n).padStart(2,'0'),cache=new Map()
function bytes(item){return gunzipSync(Uint8Array.from(atob(item.blob),c=>c.charCodeAt(0)))}
function cached(item){
 if(!cache.has(item))cache.set(item,load(item))
 return cache.get(item)
}
async function load(item){
 if(item.actors)return assemble(item,id=>cached(list.find(a=>a.id===id)))
 const data=await loader.parseAsync(bytes(item).slice().buffer,'')
 const box=new T.Box3().setFromObject(data.scene,true),size=box.getSize(new T.Vector3())
 const extent=Math.max(...size),s=10/extent
 if(!Number.isFinite(s)||s<=0)throw Error('Invalid bounds on '+item.name)
 const root=new T.Group()
 root.add(data.scene)
 data.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 root.scale.setScalar(s)
 const mixers=[]
 function animate(object,offset){
   const mixer=new T.AnimationMixer(object)
   for(const clip of data.animations)mixer.clipAction(clip).play()
   mixers.push({mixer,offset})
 }
 animate(data.scene,0)
 const school=new T.Group()
 if(item.id==='herring'){
   for(let i=0;i<6;i++){
     const fish=clone(data.scene)
     fish.position.set((8+i*.83)/s,((i%2?1:-1)*4.77+.73+Math.sin(i)*.42)/s,((i%3-1)*11.2+4)/s)
     fish.rotation.y=.16*Math.sin(i)
     school.add(fish)
     animate(fish,i*.17)
   }
 }
 root.add(school)
 return {root,s,extent,box,size,mixers,school,clips:data.animations,durations:data.animations.map(a=>a.duration)}
}
let current,model,index=0,request=0,t=1.25,paused=params.has('still'),studio=false,view=0
function update(){
 if(!model)return
 const {root,s,school,mixers,size,extent}=model
 controls.update()
 const zone=studio?'studio':current.zone, wet=zone==='life'||zone==='reef'
 school.visible=!studio
 model.tick?.(t)
 const meters=Math.max(6.5,extent/10)
 water(zone,t,meters,current.id==='inlet'?1:meters,current.actors?0:size.x*s*.5,size.z*s*.5)
 for(const {mixer,offset} of mixers)mixer.setTime(t+offset)
 if(zone==='ship'||current.id==='lantern'&&!studio){
   const p=floatPose(0,0,0,size.z*s*meters,size.x*s*meters,t,.22)
   root.position.y=p.heave/meters-.065
   root.rotation.set(p.pitch,0,p.roll,'YXZ')
 }else{
   root.position.y=zone==='life'?.07*Math.sin(t*1.4):zone==='air'?.09*Math.sin(t):0
   root.rotation.set(0,0,zone==='air'?.048*Math.sin(.8*t):0)
 }
 fill.color.set(wet?0x99e5ff:0xe9f6ff)
 fill.groundColor.set(wet?0x6497a6:0xbcc8d3)
 sun.color.set(wet?0xd6fff6:studio?0xfff7ed:0xffebca)
 fog.near=camera.position.distanceTo(controls.target)+1
 fog.far=fog.near+14
 scene.fog=wet?fog:null
 renderer.render(scene,camera)
 dirty=false
}
const fog=new T.Fog(0x135166,19,36)
function toggle(selector,i){[...$(selector).children].forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',i===j)})}
function pose(number){
 view=number
 if(!model)return
 const wide=model.full&&(view===1||view===2)
 const box=wide?model.full:model.box,s=wide?1:model.s
 const size=box.getSize(new T.Vector3()).multiplyScalar(s), center=box.getCenter(new T.Vector3()).multiplyScalar(s)
 const surface=!studio&&['ship','coast'].includes(current.zone)
 if(surface&&!wide){size.y=box.max.y*s;center.y=size.y/2}
 const side=current.zone==='air'?.52:current.zone==='life'?.42:.55
 const vectors=[[-1,studio?.36:current.actors?.19:current.zone==='life'?.1:current.zone==='reef'?.40:current.zone==='air'?.14:.146,-side],[1,studio?.08:.13,0],[-.08,1,-.025],[-1,.32,.56]]
 if(wide)vectors[1]=[-1,.24,0]
 const dir=new T.Vector3(...vectors[view]).normalize()
 const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize()
 const up=new T.Vector3().crossVectors(dir,right)
 const project=v=>size.dot(new T.Vector3(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)))
 const tan=Math.tan(camera.fov*Math.PI/360)
 const d=Math.max(project(right)/(.87*camera.aspect),project(up)/.73)/(tan*2)+(wide?.45:.21)*project(dir)
 const fit=current.actors?1:current.zone==='reef'?(view===1?1.04:.81):current.zone==='air'?(view===1?.86:.78):1
 const distance=d*(view===3?.53:view===2?1:fit)
 center.y-=distance*tan*(innerWidth<=1080?.12:.045)
 controls.target.copy(center)
 camera.position.copy(center).addScaledVector(dir,distance)
 if(surface)camera.position.y=Math.max(.8,camera.position.y)
 controls.maxPolarAngle=surface||(!studio&&current.zone==='reef')?Math.PI*.496:Math.PI*.985
 toggle('#views',view)
 toggle('#settings',Number(studio))
 if(!params.has('review'))update()
}
async function select(n){
 const token=++request
 index=(n+list.length)%list.length
 const item=list[index]
 delete document.body.dataset.ready
 $('nav').classList.remove('open')
 try{
   const next=await cached(item)
   if(token!==request)return
   if(model)scene.remove(model.root)
   model=next;current=item;scene.add(model.root)
   const {extent}=model
   $('h1').textContent=item.name
   $('#type').textContent=item.description
   $('#serial').textContent=(item.actors?'Scene ':'Plate ')+pad(index+1)+' / '+pad(list.length)+'     ·     '+item.group
   $('#save').disabled=!!item.actors
   $('#save').style.opacity=item.actors?.38:1
   $('.spec').textContent=item.actors?item.actors.length+' instances   ·   True relative scale':(extent<1?Math.round(extent*100)+' cm':extent.toFixed(1)+' m')+' span   ·   '+item.triangles.toLocaleString('en-US')+' tris   ·   '+(item.clips.length?'Animated':'Static mesh')
   document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===index))
   pose(0)
   document.body.dataset.ready=item.id
 }catch(e){$('#error').textContent=String(e);throw e}
}
function pause(value){
 paused=value
 $('#pause').textContent=paused?'▷':'❚❚'
 $('#pause').setAttribute('aria-label',paused?'Play':'Pause')
}
function resize(){
 const canvas=$('canvas')
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
 camera.aspect=canvas.clientWidth/canvas.clientHeight
 camera.updateProjectionMatrix()
 pose(view)
}
for(const [i,item] of list.entries()){
 if(item.group!==list[i-1]?.group){
   const h=document.createElement('h2');h.textContent=item.group;$('nav').append(h)
 }
 const b=document.createElement('button')
 b.innerHTML='<small>'+pad(i+1)+'</small>'+item.name
 b.onclick=()=>select(i)
 $('nav').append(b)
}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
$('#pause').onclick=()=>pause(!paused)
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
$('#save').onclick=()=>{
 if(!current||current.actors)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes(current)],{type:'model/gltf-binary'}))
 a.download=current.id+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function mode(active){studio=active;pose(view)}
document.querySelectorAll('#views button').forEach((b,i)=>b.onclick=()=>pose(i))
document.querySelectorAll('#settings button').forEach((b,i)=>b.onclick=()=>mode(!!i))
addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')select(index+1)
 if(e.key==='ArrowLeft')select(index-1)
 if(e.code==='Space'){e.preventDefault();pause(!paused)}
 if(e.key==='Escape'&&parent!==window)parent.postMessage('close-guide','*')
})
addEventListener('resize',resize)
controls.addEventListener('start',()=>toggle('#views',-1))
let dirty=false
controls.addEventListener('change',()=>{dirty=true})
if(params.has('review'))window.guide={select,pose,mode,frame(time,angle){
 pose(0)
 camera.position.sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),angle).add(controls.target)
 t=time
 update()
 return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
},sample(time){t=time;update();return {dimensions:model.size.toArray(),duration:model.durations,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}}}
resize();pause(paused)
select(Math.max(0,list.findIndex(a=>a.id===params.get('asset'))))
let last=performance.now()
renderer.setAnimationLoop(now=>{
 if(!paused){t+=Math.min(.1,(now-last)*.001);update()}
 else if(dirty&&!params.has('review'))update()
 last=now
})
