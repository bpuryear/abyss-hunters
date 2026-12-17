import {loadShadow} from '../../models/load-shadow.js'
import {installFunnels} from '../../models/funnels.js'
import {installLamps} from '../../models/lamps.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s), stage=$('#stage'),canvas=$('canvas'),nav=$('nav')
const closeUp=()=>['mount','lamp','detail','pennant'].includes(pose)
const orientations={mount:[1000,365,-245],lamp:[630,460,-860],quarter:[900,390,-390],pennant:[940,190,-285],detail:[850,590,-360],side:[1000,0,0],top:[.001,1000,0]}
// Frame the close-up past foreground lamps and flagpoles, and above railings.
const lampYaw={
 bremen:-.35,fletcher:1.24,adams:1.9,nordkapp:-.35,suffren:1.04,newport:2.6,
 spruance:1.56,kresta1:.52,kresta2:2.08,brooke:2.08,garcia:.52,
 casablanca:1.04,whidbey:1.04,sovremenny:2.08,nimitz:.52,
 type21:1.56,yamato:2.08
}
const mountYaw={
 type22:-.76,clemenceau:-.9,descubierta:.83,kresta2:.71,
 stockholm:-.52,pohjanmaa:1.06,knox:-2.6,leygues:.75,
 perry:1.15,tromp:-.52,narvik:.52,sovremenny:.52,type42:-1.2,
 skram:2.62,hamburg:1.56,juel:1.8,iroquois:.52,annapolis:-1.56,
 restigouche:-1.93,enterprise:-2.6,kortenaer:.58,nimitz:-1.22,
 forrestal:.65,kittyhawk:.65,kiev:.65,spruance:1.56,brooke:-1.04,
 kresta1:-1.04,bremen:1.05,bristol:1.05,kynda:-.52,longbeach:.52
}
const detailSize={nacken:1.94,vastergotland:2.28,stockholm:3.7,norrkoping:2.56,atle:6.64,
 helsinki:2.8,turunmaa:3.4,pohjanmaa:4.2,wodnik:3.75,p206f:3.05,
 parchim:2.85,koni:3.45,kondor:4.15,frosch:5.5,polnocny:4.6,piast:3.85,
 tarantul:2.55,osa:1.92,nanuchka:2.7,zhuk:2.25,stenka:3.9,turya:2.42,
 kaiser:12.6,sliva:6.9,
 belo:2.13,coutinho:3.4,cacine:2.08,gabriel:7.6,
 clemenceau:13,slava:6.2,ouragan:12,estienne:2.55,descubierta:4.5,
 sierra:1.38,akula:1.17,castle:3.1,island:4.9,hunt:3.5,hvid:8.1,agdlek:3.2,
 jeanne:11.4,tourville:6.5,leygues:4.7,durance:8.8,
 daphne:2.75,agosta:2.35,rubis:1.7,redoutable:3.4,
 restigouche:3.9,protecteur:6.4,zwaardvis:6.35,
 skram:5.1,juel:4.55,wielingen:4.05,hamburg:6.4,zuiderkruis:8.25}
const mountHeight={perry:640,kashin:680,longbeach:1375,leander:1375,type21:1375,type42:690,casablanca:1375,hamburg:990}
let primary=0,secondary=1,pair=false,pose='quarter',renderer,controls,w,h,token=0
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,5000),loader=new GLTFLoader()
scene.add(new T.HemisphereLight(0xf6fcff,0x829baa,1.75))
for(const [p,c,v] of [[[5,7,-4],0xffe2bb,2.35],[[-3,3,4],0xcce9ff,2.05],[[1,-2,-1],0xa2c3db,.6]]){
 const light=new T.DirectionalLight(c,v)
 light.position.set(...p)
 scene.add(light)
}
const studio=scene.children.map(light=>({light,color:light.color.clone(),power:light.intensity}))
const dusk=$('#dusk')
dusk.onclick=()=>{
 const night=document.body.classList.toggle('dusk')
 pressed(dusk,night)
 studio.forEach(({light,color,power},i)=>{
   if(night)light.color.set([0xb9ccff,0xffb686,0x90bfff,0x749fd1][i])
   else light.color.copy(color)
   light.intensity=power*(night?[.42,.28,.72,.28][i]:1)
 })
 render()
}
async function load(v){
 const stream=new Blob([Uint8Array.from(atob(v.data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 const {scene:m,animations}=await loader.parseAsync(await new Response(stream).arrayBuffer(),'')
 const box=new T.Box3().setFromObject(m,true)
 const hull=m.getObjectByName(v.model)
 // glTF may reuse hull paint on moving parts. Only the deck receives local shading.
 if(v.kind==='ship'||v.model==='agosta'||v.model==='redoutable')hull.material=hull.material.clone()
 const shadow=loadShadow(v.model,hull,m.children)
 const smoke=installFunnels(m,v.model)
 const lamps=installLamps(m,v.model,hull)
 const root=new T.Group()
 root.add(m)
 m.position.sub(box.getCenter(new T.Vector3()))
 root.scale.setScalar(v.length/(box.max.z-box.min.z))
 const clip=animations.find(c=>c.name==='Under way')||animations[0]
 if(!clip||Math.abs(clip.duration-12)>.01)throw Error('Missing loop on '+v.name)
 const mixer=new T.AnimationMixer(m)
 mixer.clipAction(clip).play()
 root.updateMatrixWorld()
 const size=detailSize[v.model]??(v.kind==='sub'?Math.max(3.5,v.beam*.62):Math.max(5.5,v.beam*.53))
 const center=m.localToWorld(new T.Vector3(...v.focus))
 root.userData={mixer,lamps,smoke,shadow,detail:{size,center}}
 if(lamps){
   const center=m.localToWorld(new T.Vector3(...lamps.focus))
   center.x+=Math.sign(center.x)*1.05
   root.userData.lamp={size:9.6/3.5,center}
   if(lamps.mountFocus)root.userData.mount={size:7.5/3.5,center:m.localToWorld(new T.Vector3(...lamps.mountFocus))}
 }
 if(v.pennant){
   let flag
   m.traverse(o=>{if(o.morphTargetInfluences)flag=o})
   const pivot=flag.getWorldPosition(new T.Vector3())
   const scale=flag.getWorldScale(new T.Vector3()).x
   root.userData.pennant={size:scale,center:pivot.addScaledVector(new T.Vector3(0,-.26,.46),scale)}
 }
 return root
}
const selected=()=>pair?[primary,secondary]:[primary]
const pressed=(el,yes)=>el.setAttribute('aria-pressed',yes)
fleet.forEach((v,i)=>{
 if(v.year!==fleet[i-1]?.year)nav.insertAdjacentHTML('beforeend','<small data-period="'+v.year+'">'+v.year+' &nbsp; / &nbsp; '+fleet.filter(x=>x.year===v.year).length+' vessels</small>')
 const b=v.button=document.createElement('button')
 b.dataset.period=v.year
 b.innerHTML='<img alt="" src="data:image/webp;base64,'+v.thumb+'">'+v.name
 nav.append(b)
 b.onclick=()=>{
  if(!pair)primary=i
  else if(i===primary)[primary,secondary]=[secondary,primary]
  else secondary=i
  refresh()
 }
})
const years=$('#years')
const narrow=matchMedia('(max-width:950px) and (min-height:521px)')
function positionYears(){if(narrow.matches)nav.before(years);else nav.prepend(years)}
narrow.addEventListener('change',positionYears)
positionYears()
let year=0
const search=$('#search')
const empty=document.createElement('div')
empty.id='empty'
empty.hidden=true
empty.textContent='No matching vessels'
nav.append(empty)
function filter(){
 const query=search.value.trim().toLowerCase()
 const matches=new Set()
 for(const v of fleet){
   v.button.hidden=!!year&&v.year!==year||![v.name,v.role,v.nation].join(' ').toLowerCase().includes(query)
   if(!v.button.hidden)matches.add(v.year)
 }
 empty.hidden=matches.size>0
 for(const row of nav.querySelectorAll('small'))row.hidden=!matches.has(+row.dataset.period)
 nav.scrollTop=nav.scrollLeft=0
}
search.oninput=filter
for(const b of years.querySelectorAll('button')){
 b.onclick=()=>{
  year=+b.dataset.year
  for(const other of years.querySelectorAll('button'))pressed(other,b===other)
  search.value=''
  filter()
  if(year&&fleet[pair?secondary:primary].year!==year){
    const id=fleet.findIndex((x,i)=>x.year===year&&(!pair||i!==primary))
    if(pair)secondary=id
    else primary=id
    refresh()
  }
 }
}
const turn=$('#turn'),tilt=$('#tilt'),auto=$('#auto'),preview=$('#preview')
const flyby=$('#flyby'),marker=$('#flyby circle')
let manual,following=false
// A looping art cue in the ship frame. The dot shows lateral position
// and height, including while paused and scrubbing.
const cue={track:new T.Vector3()}
function pass(t,origin){
 const u=Math.sin((t%12)*Math.PI/6)
 marker.setAttribute('cx',43+38*u)
 marker.setAttribute('cy',2+12*u*u)
 const [x,y,z]=origin
 cue.track.set(x+(x<0?-64:64),y+4+13*(1-u*u),z+(pose==='lamp'?0:-27)+35*u)
 return cue
}
function setFollow(on){
 following=on
 if(!on){
   marker.setAttribute('cx',43)
   marker.setAttribute('cy',2)
 }
 pressed(flyby,on)
}
function setManual(active){
 setFollow(false)
 if(active){
   const value=Number(turn.value)
   manual=pose==='lamp'?{lampTurn:value}:{turn:value}
   if(!tilt.hidden)manual.lift=Number(tilt.value)
 }else{
   manual=undefined
   turn.value=tilt.value=0
 }
 pressed(auto,!active)
}
turn.oninput=tilt.oninput=()=>{setManual(true);render()}
auto.onclick=()=>{setManual(!manual&&!following);render()}
flyby.onclick=()=>{
 const on=!following
 setManual(false)
 setFollow(on)
 pressed(auto,!on)
 render()
}
const power=$('#power')
let loss=0
function setLoss(value){
 loss=value
 power.textContent='Power · '+['Full','Dim','Off'][loss]
 turn.disabled=tilt.disabled=auto.disabled=flyby.disabled=loss===2
}
power.onclick=()=>{setLoss((loss+1)%3);render()}
function hasTilt(i){
 const crest=fleet[i].mesh?.userData.lamps?.group.getObjectByName('crest')
 return crest?.isBone&&crest.parent?.isBone&&crest.parent.name==='pod'
}
function syncPreview(){
 power.hidden=pose!=='mount'&&pose!=='lamp'
 if(power.hidden)setLoss(0)
 preview.hidden=power.hidden
 const label=pose==='lamp'?'Lamp turn':'Mount turn'
 tilt.hidden=tilt.labels[0].hidden=pose!=='mount'||!selected().every(hasTilt)
 flyby.hidden=power.hidden||(pose==='mount'&&tilt.hidden)
 if(tilt.hidden)tilt.value=0
 setManual(!!manual&&!preview.hidden&&turn.getAttribute('aria-label')===label)
 turn.setAttribute('aria-label',label)
}
function refresh(){
 if(primary===secondary||year&&fleet[secondary].year!==year)secondary=fleet.findIndex((x,i)=>i!==primary&&(!year||x.year===year))
 const ids=selected()
 $('#lamp').hidden=!ids.every(i=>fleet[i].kind==='ship')
 if($('#lamp').hidden&&pose==='lamp')pose='detail'
 $('#pennant').hidden=!ids.every(i=>fleet[i].pennant)
 if($('#pennant').hidden&&pose==='pennant')pose='detail'
 fleet.forEach((v,i)=>pressed(v.button,ids.includes(i)))
 $('#plates').classList.toggle('pair',pair)
 $('#plates').innerHTML=ids.map((i,n)=>{
 const v=fleet[i]
 return '<article><div><div class="label">'+(pair?(n?'B · ':'A · '):'')+v.year+' / '+v.nation+' / '+v.role+'</div><h1>'+v.name+'</h1></div><aside><small>Approx. length</small>'+v.length+' m</aside><img alt="" src="'+v.button.firstChild.src+'"></article>'
 }).join('')
 pressed($('#compare'),pair)
 $('#compare').textContent=pair?'Exit comparison':'Compare'
 $('#mode').textContent=pair?'Equal scale':'Single view'
 if(pair)$('#plates article .label').append(' · Pinned')
 if(pair)$('#plates article+article .label').append(' · Equal scale')
 if(!renderer)return
 $('#mount').hidden=true
 delete stage.dataset.loaded
 const t=++token
 Promise.all(ids.map(i=>fleet[i].promise??=load(fleet[i]))).then(models=>{
  if(t!==token)return
  $('#mount').hidden=!models.every(model=>model.userData.mount)
  if($('#mount').hidden&&pose==='mount')pose='detail'
  models.forEach((model,i)=>fleet[ids[i]].mesh=model)
  syncPreview()
  for(const v of fleet){
   if(!v.mesh||models.includes(v.mesh))continue
   v.mesh.traverse(o=>{
    o.geometry?.dispose()
    o.material?.dispose()
   })
   v.mesh=v.promise=null
  }
  resize()
  stage.dataset.loaded=ids.join(',')
 }).catch(fallback)
}
let paused=false,last=0,elapsed=0
function playback(){
 pressed($('#pause'),paused)
 $('#pause').innerHTML=(paused?'Play':'Pause')+'<span>animation</span>'
}
playback()
$('#pause').onclick=()=>{paused=!paused;playback()}
const timeline=$('#time')
function clock(){
 timeline.value=elapsed
 $('output').textContent=elapsed.toFixed(1)+' / 12 s'
}
timeline.oninput=()=>{
 paused=true
 playback()
 elapsed=Number(timeline.value)
 clock()
 render()
}
function animate(now){
 if(!renderer)return
 requestAnimationFrame(animate)
 if(paused||document.hidden||$('#pause').hidden){last=now;return}
 if(now-last<1000/32)return
 elapsed=(elapsed+Math.min(.25,(now-last)/1000))%12
 clock()
 last=now
 if(stage.dataset.loaded)render()
}
function render(){
 if(!renderer||!w||selected().some(i=>!fleet[i].mesh))return
 $('#zoom').textContent=Math.round(cam.zoom*100)+'%'
 for(const [i,id] of selected().entries()){
 const model=fleet[id].mesh
 if(!model)continue
 const y=stage.clientHeight-(i+1)*h
 renderer.setViewport(0,y,w,h)
 renderer.setScissor(0,y,w,h)
 model.userData.mixer?.setTime(elapsed)
 model.userData.shadow?.sample()
 model.userData.smoke?.sample(elapsed)
 model.userData.lamps?.setDamage(loss)
 const lights=model.userData.lamps
 if(lights)lights.sample(elapsed,following?pass(elapsed,pose==='lamp'?lights.focus:lights.mountFocus):manual)
 if(closeUp()){
   const {center}=model.userData[pose]
   model.rotation.y=center.x<0?Math.PI:0
   if(pose==='detail'&&['kortenaer','stlaurent','leygues','castle'].includes(fleet[id].model))model.rotation.y+=1.43
   if(pose==='detail'&&fleet[id].model==='norrkoping')model.rotation.y+=1.1
   if(pose==='detail'&&fleet[id].model==='atle')model.rotation.y+=1.65
   if(pose==='detail'&&fleet[id].model==='stockholm')model.rotation.y+=2.53
   if(pose==='detail'&&fleet[id].model==='frosch')model.rotation.y-=.61
   if(pose==='detail'&&fleet[id].model==='zhuk')model.rotation.y-=.65
   if(pose==='detail'&&fleet[id].model==='sliva')model.rotation.y=Math.PI-.25
   if(pose==='detail'&&fleet[id].model==='ouragan')model.rotation.y+=1.25
   if(pose==='detail'&&fleet[id].model==='redoutable')model.rotation.y+=.97
   if(pose==='detail'&&['sierra','rubis'].includes(fleet[id].model))model.rotation.y+=.48
   if(pose==='detail'&&['hunt','island'].includes(fleet[id].model))model.rotation.y+=.6
   if(pose==='detail'&&['agdlek','hvid','akula'].includes(fleet[id].model))model.rotation.y-=.51
   if(pose==='lamp')model.rotation.y+=lampYaw[fleet[id].model]??0
   if(pose==='mount')model.rotation.y+=mountYaw[fleet[id].model]??0
   model.position.copy(center).negate().applyEuler(model.rotation)
 }else{
   model.rotation.y=0
   model.position.set(0,0,0)
 }
 scene.add(model)
 renderer.render(scene,cam)
 scene.remove(model)
 }
}
function fit(){
 cam.zoom=1
 controls.target.set(0,0,0)
 cam.position.set(...orientations[pose])
 // Look beneath the projecting wing so the painted number stays visible.
 if(pose==='detail'&&selected().some(i=>fleet[i].model==='zwaardvis'))cam.position.y=255
 if(pose==='mount')for(const i of selected())cam.position.y=Math.max(cam.position.y,mountHeight[fleet[i].model]??0)
 controls.update()
 cam.updateMatrixWorld()
 let span=0
 const point=new T.Vector3()
 for(const i of selected()){
 const model=fleet[i].mesh
 if(!model)return
 if(closeUp()){
   span=Math.max(span,model.userData[pose].size*Math.max(3.5/w,1.9/h))
   continue
 }
 model.position.set(0,0,0)
 model.rotation.y=0
 model.updateMatrixWorld()
 model.userData.lamps?.detail(false)
 model.traverseVisible(obj=>{
 if(!obj.isMesh)return
 const a=obj.geometry.attributes.position
 const m=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld)
 for(let j=0;j<a.count;j++){
 point.fromBufferAttribute(a,j).applyMatrix4(m)
 span=Math.max(span,Math.abs(point.x)/(.45*w),Math.abs(point.y)/(.37*h))
 }
 })
 model.userData.lamps?.detail(true)
 }
 cam.left=-w*span/2;cam.right=-cam.left
 cam.top=h*span/2;cam.bottom=-cam.top
 cam.setViewOffset(w,h,0,closeUp()?0:-Math.min(pair?24:38,h*.1),w,h)
 cam.updateProjectionMatrix()
 for(const p of Object.keys(orientations))pressed($('#'+p),pose===p)
 render()
}
function resize(){
 if(!renderer)return
 w=stage.clientWidth;h=Math.floor(stage.clientHeight/selected().length)
 renderer.setSize(w,stage.clientHeight,false)
 if(w&&h)fit()
}
function fallback(e){
 console.warn(e)
 renderer=null
 document.body.classList.add('fallback')
 $('#timeline').style.display=$('#pause').style.display=$('footer').style.display=canvas.style.display='none'
 preview.hidden=true
 $('.note').textContent='Still previews · 3D requires WebGL 2 and a modern browser'
}
$('#compare').onclick=()=>{pair=!pair;if(!pair&&year&&fleet[primary].year!==year)[primary,secondary]=[secondary,primary];refresh()}
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.setScissorTest(true)
 controls=new OrbitControls(cam,canvas)
 controls.minZoom=.35;controls.maxZoom=12
 controls.addEventListener('change',render)
 controls.addEventListener('change',()=>{
 if(Math.abs(cam.position.clone().sub(controls.target).normalize().dot(new T.Vector3(...orientations[pose]).normalize())-1)>.0001)pressed($('#'+pose),false)
 })
 for(const p of [...Object.keys(orientations),'reset'])$('#'+p).onclick=()=>{pose=p==='reset'?'quarter':p;syncPreview();resize()}
 for(const p of ['in','out'])$('#'+p).onclick=()=>{
 cam.zoom=T.MathUtils.clamp(cam.zoom*(p==='in'?1.25:.8),.35,12)
 cam.updateProjectionMatrix();render()
 }
 requestAnimationFrame(animate)
 new ResizeObserver(resize).observe(stage)
}catch(e){fallback(e)}
refresh()
