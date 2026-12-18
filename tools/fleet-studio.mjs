// Bundle the exact review register and runtime hooks into an offline inspection tool.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const [source,output]=process.argv.slice(2)
const {outputFiles}=await build({stdin:{resolveDir:resolve(source),contents:`
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {navalRegister} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'
import fleet from './models/naval.json' with {type:'json'}
const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.055,3000)
const r=new T.WebGLRenderer({antialias:true,alpha:true})
r.setPixelRatio(Math.min(2,devicePixelRatio))
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
$('stage').append(r.domElement)
const controls=new OrbitControls(camera,r.domElement)
controls.minDistance=.6
controls.maxDistance=1800
const sun=new T.DirectionalLight(0xffebce,2.65)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.018
const rim=new T.DirectionalLight(0xb3ddff,1.7)
rim.position.set(-35,25,45)
scene.add(sun,sun.target,rim,new T.HemisphereLight(0xd4e8ff,0x938c83,1.62))
const guns={
  ticonderoga:['Mk 45','Mk 26','Mk 26','Mk 45'],
  perry:['Mk 75','Phalanx'],
  spruance:['Mk 45','Mk 45','Phalanx','Phalanx'],
  type42:['Mk 8','Sea Dart','Twin AA','Twin AA'],
  type22:['Sea Wolf','Sea Wolf','Twin AA','Twin AA'],
  udaloy:['AK-100','AK-100',...Array(4).fill('AK-630')],
  sovremenny:['AK-130','AK-130',...Array(4).fill('AK-630')]
}
for(const u of [...navalRegister].sort((a,b)=>b.year-a.year||a.name.localeCompare(b.name))){
  $('ship').add(new Option(u.name+' · '+u.year,u.model))
}
let root,asset,selected,time=0,last=0,dirty=true,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function preset(label,target,offset,extent){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>{
    selected=b
    for(const e of $('angles').children)e.setAttribute('aria-pressed',e===b)
    controls.target.fromArray(target)
    camera.position.fromArray(offset).multiplyScalar(Math.max(1,1.65/camera.aspect)).add(controls.target)
    controls.update()
    sun.target.position.copy(controls.target)
    sun.position.copy(controls.target).add(new T.Vector3(135,186,-155))
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:20,far:500})
    sun.shadow.camera.updateProjectionMatrix()
    dirty=true
  }
  $('angles').append(b)
}
function change(){
  if(root){
    scene.remove(root)
    root.traverse(o=>{
      if(!o.isMesh)return
      o.geometry.dispose()
      o.material.map?.dispose()
      o.material.dispose()
    })
  }
  const id=$('ship').value,u=navalRegister.find(x=>x.model===id)
  asset=fleet[id]
  root=weatherHull(navalModel(u))
  skySheen(root)
  root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  scene.add(root)
  $('angles').replaceChildren()
  const l=u.length,y=u.kind==='sub'?0:l*.05
  preset('Profile',[0,y,0],[l*1.22,l*.15,-l*.14],l*.6)
  preset('Quarter',[0,y,0],[-l*.76,l*.47,l*.92],l*.6)
  for(const [i,m] of (asset.batteries??[]).entries()){
    const [x,h,z]=m.base,sign=m.side||1,d=m.side?7:14
    const gun=guns[id][i]
    const side=m.side?(m.side>0?'Stbd':'Port'):''
    const location=side?side+(asset.batteries.length===6?' '+(i%2+1):''):(z<0?'Bow':'Aft')
    const label=gun+(guns[id].indexOf(gun)===guns[id].lastIndexOf(gun)?'':' · '+(id==='udaloy'&&!side?i+1:location))
    preset(label,[x+sign*(m.side ? .8 : 0),h+(m.side?1.3:1.7),z],[sign*d,d*.44,(z>0?1:-1)*d*.62],d)
  }
  for(const {pivot,name} of asset.screws??[]){
    preset(name.replace(/(Port|Starboard|Main)Screw/,'$1 screw'),pivot,[Math.sign(pivot[0]||1)*6,2,15],12)
  }
  if(asset.pin){
    const [x,h,z,s]=asset.pin
    preset(root.children[1].name,[x+s*.05,h-s*.29,z+s*.46],[-s*1.72,s*.16,s*.36],s*3)
  }
  $('label').textContent=u.nation+'　/　'+u.role+'　/　'+l+' m'
  $('angles').firstChild.click()
  sync()
}
function sync(){
  const near=$('lod').value==='near',active=$('lod').value!=='far'
  const loss=Number($('damage').checked)
  root.userData.detail(near)
  root.userData.setDamage(loss)
  sample()
  $('play').textContent=playing?'Pause':'Play'
  $('stats').textContent=(near?asset.triangles:asset.distant).toLocaleString('en-US')+' hull tris'
  $('state').textContent=[asset.pin?(near?'Cloth live':'Cloth hidden'):'',
    root.userData.animateDeck?(active&&!loss?'Rig live':'Rig at rest'):''].filter(Boolean).join('  /  ')||'Static hull'
  dirty=true
}
function sample(){
  root.userData.animateDeck?.(time,8,0,$('lod').value!=='far',Number($('damage').checked))
  root.userData.animate?.(time)
  $('seek').value=time
  $('time').textContent=time.toFixed(2)+' s'
  dirty=true
}
function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage')
  r.setSize(w,h)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  selected?.click()
}
window.addEventListener('resize',resize)
resize()
$('ship').value='ticonderoga'
$('ship').onchange=change
$('lod').onchange=$('damage').onchange=sync
$('play').onclick=()=>{playing=!playing;sync()}
$('seek').oninput=()=>{playing=false;time=+$('seek').value;sync()}
controls.addEventListener('change',()=>dirty=true)
change()
r.setAnimationLoop(now=>{
  if(playing&&(asset.pin||root.userData.animateDeck)){
    time=(time+Math.min(.1,(now-last)/1000))%24
    sample()
  }
  last=now
  if(dirty){r.render(scene,camera);dirty=false}
})
`},bundle:true,minify:true,write:false,format:'iife'})
const license=await readFile(resolve(source,'node_modules/three/LICENSE'),'utf8')
await writeFile(output,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Abyss · Fleet studio</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#d3e0e7;background:#0d1a23;font:14px system-ui;height:100dvh;display:grid;grid-template-rows:auto minmax(180px,1fr) auto auto}
header,footer,nav{display:flex;align-items:center;gap:8px;padding:13px 20px;flex-wrap:wrap}
header{border-bottom:1px solid #385462}nav{justify-content:center;border-block:1px solid #385462}
strong{color:#f2cd86;letter-spacing:2px;font:600 13px monospace;margin-right:12px}
main{position:relative;background:radial-gradient(ellipse at 54% 38%,#587788,#273f4f 55%,#142633);overflow:hidden}
canvas{display:block}small,output{color:#c1d0d7;font:12px monospace}small{margin-right:auto}
aside{position:absolute;left:16px;bottom:12px;background:#091b27b8;padding:6px 10px;border-radius:4px;pointer-events:none;font:12px monospace;line-height:1.8;text-shadow:0 1px 4px #101a22}
button,select{color:inherit;background:#172d3a;border:1px solid #3f5a69;padding:8px 11px;border-radius:4px;cursor:pointer}
button:hover,button[aria-pressed=true]{background:#f0c77c;color:#10202a}
#ship{font-size:16px;font-weight:600}input{accent-color:#f3c67c;cursor:pointer}input[type=range]{flex:1;min-width:60px}
#play{width:72px}label{white-space:nowrap}
@media(max-width:820px){header,footer,nav{padding:7px;gap:5px}button,select{padding:6px;font-size:12px}#ship{font-size:13px}strong,small,aside span{display:none}aside{left:10px;bottom:7px}}
</style>
<header><strong>ABYSS　/　FLEET</strong><select id="ship" aria-label="Ship"></select><small id="label"></small>
<select id="lod" aria-label="Simulated detail range"><option value="near">High · under 650 m</option><option value="middle">High · 650–900 m</option><option value="far">Economy / 900 m+</option></select>
<label><input type="checkbox" id="damage"> Damage</label></header>
<main id="stage"><aside><span>Drag to orbit　·　Scroll to zoom　·　Right-drag to pan<br></span><b id="stats"></b>　/　<b id="state"></b></aside></main>
<nav id="angles" aria-label="Inspection views"></nav>
<footer><button id="play">Play</button><input id="seek" type="range" min="0" max="24" step=".01" value="0" aria-label="Patrol seconds"><output id="time"></output></footer>
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script><!--${license}--></html>`)
