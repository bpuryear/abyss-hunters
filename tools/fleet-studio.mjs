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
// Fixed side elevation. Horizontal scale depends on the window size,
// so different numbers of station buttons cannot change a comparison.
const elevation=new T.OrthographicCamera(-200,200,100,-100,1,600)
elevation.position.set(300,20,0)
elevation.lookAt(0,20,0)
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
  nimitz:['Phalanx','Sea Sparrow','Phalanx','Sea Sparrow','Sea Sparrow','Phalanx'],
  perry:['Mk 75','Phalanx'],
  spruance:['Mk 45','Mk 45','Phalanx','Phalanx'],
  type42:['Mk 8','Sea Dart','Twin AA','Twin AA'],
  type22:['Sea Wolf','Sea Wolf','Twin AA','Twin AA'],
  udaloy:['AK-100','AK-100',...Array(4).fill('AK-630')],
  sovremenny:['AK-130','AK-130',...Array(4).fill('AK-630')]
}
// Packed order. Each view specifies eye offsets outboard, up and toward
// the nearest end, then optional barrel lead and drop below the pivot.
// Look along the twin guides so their separation survives the swing.
const singleAA=[['20 mm · Port',4.7,2.1,3.8],['20 mm · Stbd',4.7,2.1,3.8]]
const cruiserBow=['Mk 10 · Bow',6.8,7.4,13,0,.6]
const cruiserAA=[['Phalanx · Port',9,3.4,4.8],['Phalanx · Stbd',9,3.4,4.8]]
const krestaGuns=[['AK-725 · Port',8,3.6,5],['AK-725 · Stbd',8,3.6,5]]
const searchlight=['Searchlight',3.6,1.6,3.2]
const quad=location=>['Quad 40 mm · '+location,6,4.7,7]
const closeViews={
  essex:[
    ['Twin 5 in · Aft low',13,6,10,1],['Twin 5 in · Aft high',13,6,10,1],
    ['Twin 5 in · Fwd high',13,6,10,1],['Twin 5 in · Fwd low',13,6,10,1],
    ['5 in · Port aft 1',8,6,-10],['5 in · Port aft 2',8,6,10],
    ['5 in · Port fwd 1',8,6,-10],['5 in · Port fwd 2',8,6,10],
    quad('Port aft'),quad('Stbd aft'),quad('Port fwd'),quad('Stbd fwd'),
    quad('Island 1'),quad('Island 2'),quad('Island 3'),quad('Island 4')],
  casablanca:[
    ['5 in · Stern',9,4,9,1.4],
    ['Twin 40 mm · Port aft',5,4,6],['Twin 40 mm · Port fwd',5,4,6],
    ['Twin 40 mm · Stbd aft',5,4,6],['Twin 40 mm · Stbd fwd',5,4,6]],
  viic:[['8.8 cm · Bow',7,3,5,1],['20 mm · Upper',3.4,4.7,3.2,.36],['20 mm · Lower',4.8,.55,3.5,.4]],
  tclass:[['4 in · Bow',7,5.1,6,1.2]],
  gato:[['4 in/50 · Bow',7,4.2,6,1.25],['20 mm · Forward',4.8,2.3,3.6,.4],['20 mm · Aft',4.8,2.3,3.6,.4]],
  b1:[['14 cm · Aft',10,5.5,8,1.8],['Twin 25 mm',-5,4,5,.55]],
  flower:[['4 in · Bow',7,5.1,6,1.2],...singleAA,['Pom-pom · Aft',5.6,3,4.6,.5],
    ['Searchlight · Port',3.6,1.6,3.2],['Searchlight · Stbd',3.6,1.6,3.2]],
  // The first after gun points toward the bow, so reverse its camera and lead.
  z36:[['Twin 15 cm · Bow',14,6,10,2],['15 cm · Aft 1',12,6,-7,-1.8],
    ['15 cm · Aft 2',12,6,7,1.8],['15 cm · Aft 3',12,6,7,1.8],
    ['Twin 37 mm · Port',6.2,3.7,5],['Twin 37 mm · Stbd',6.2,3.7,5],searchlight],
  tribal:[['A · Twin 4.7 in',10,5,9,1.4],['B · Twin 4.7 in',10,5,9,1.4],
    ['X · Twin 4 in',9,4.5,8,1.2],['Y · Twin 4.7 in',10,5,9,1.4],...singleAA,searchlight],
  river:[['4 in · Bow',7,5.1,6,1.2],['4 in · Aft',8,4,7,1.2],...singleAA,searchlight],
  kresta1:[['M-1 Volna · Bow',9,7,12,0,.7],['M-1 Volna · Aft',9,7,12,0,.7],...krestaGuns],
  kresta2:[['M-11 Shtorm · Bow',10,8,13,0,.7],['M-11 Shtorm · Aft',10,8,13,0,.7],...krestaGuns],
  belknap:[cruiserBow,['Mk 42 · Aft',14,5,8,1.8],...cruiserAA],
  leahy:[cruiserBow,['Mk 10 · Aft',6.8,7.4,13,0,.6],...cruiserAA],
  leander:[['Twin Mk 6',12,6,10,1.4,.45],['Sea Cat',4.6,4,10],...singleAA],
  kashin:[['AK-726 · Bow',9,6,9,1],['M-1 Volna · Bow',9,7,12,0,.7],
    ['M-1 Volna · Aft',9,7,12,0,.7],['AK-726 · Aft',10,6,9,1]],
  type21:[['Mk 8',12,6,9,1.4,.65],['Sea Cat',4.6,4,10],...singleAA],
  bristol:[['Mk 8',12,6,9,1.4,.65],['Sea Dart',12,7,10,0,.36],
    ['Twin 30 mm · Port',6.2,3.7,-6.3],['Twin 30 mm · Stbd',6.2,3.7,-6.3],...singleAA],
  kidd:[['Mk 45 · Bow',13,4.7,7,1.8],['Mk 26 · Bow',6,6.4,12,0,.39],
    ['Mk 26 · Aft',6,6.4,12,0,.39],['Mk 45 · Aft',13,4.7,7,1.8],
    ['Phalanx · Stbd',9,3.24,4.86],['Phalanx · Port',9,3.24,4.86]],
  adams:[['Mk 42 · Bow',14,5,7.56,1.8],['Mk 42 · Aft',14,5,7.56,1.8],
    ['Mk 11',6.1,6.8,12,0,.65]],
  knox:[['Mk 42',14,5,7.56,1.8],['Mk 25',11,4.4,6.5,0,.44]],
  brooke:[['Mk 30',11,4,6,1],['Mk 13',13.2,5.1,7.3,0,.66]],
  garcia:[['Mk 30 · Bow',11,4,6,1],['Mk 30 · Aft',11,4,6,1]],
  grisha:[['Osa-M',8,5,7,0,.96],['AK-725',8,5,9,1],['AK-630',5.7,3,4.6,.48]],
  petya:[['AK-726 · Bow',9,6,9,1],['AK-726 · Aft',10,6,9,1]],
  ugra:[['AK-725 · Bow',8,2.9,4.3,1],['AK-725 · Upper',6.7,3.8,7.9,1],
    ['AK-725 · Port',8,2.9,4.3,1],['AK-725 · Stbd',8,2.9,4.3,1]]
}
const ships=[...navalRegister].sort((a,b)=>b.year-a.year||a.name.localeCompare(b.name))
function section(id){
  const a=fleet[id]
  if(a.scanners?.length)return a.batteries?'Search radar and guns':'Radar and flags'
  if(a.batteries&&a.pin)return 'Batteries and flags'
  if(a.batteries)return 'Batteries'
  if(a.screws)return 'Propellers'
  return a.pin?'Flags':'Static hulls'
}
for(const label of ['Search radar and guns','Radar and flags','Batteries and flags','Batteries','Propellers','Flags','Static hulls']){
  const group=document.createElement('optgroup')
  group.label=label
  for(const u of ships)if(section(u.model)===label)group.append(new Option(u.name+' · '+u.year,u.model))
  $('ship').append(group)
}
let root,asset,selected,time=0,last=0,dirty=true,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function preset(label,target,offset,extent,aspect=1.65){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>{
    selected=b
    if(b!==$('angles').firstChild)$('scale').checked=false
    controls.enabled=!$('scale').checked
    $('ruler').hidden=controls.enabled
    $('help').hidden=!controls.enabled
    $('stage').classList.toggle('scaled',!controls.enabled)
    for(const e of $('angles').children)e.setAttribute('aria-pressed',e===b)
    controls.target.fromArray(target)
    camera.position.fromArray(typeof offset==='function'?offset():offset).multiplyScalar(Math.max(1,aspect/camera.aspect)).add(controls.target)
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
  if(id==='b1')preset('Catapult',[0,3,-31],[16,16,-32],23)
  for(const [i,m] of (asset.batteries??[]).entries()){
    const [x,h,z]=m.base,sign=m.side||1,d=m.side?7:14
    if(closeViews[id]){
      const [title,across,up,along,lead=0,drop=0]=closeViews[id][i]
      const end=Math.sign(z)||1,outboard=Math.sign(x)||1
      preset(title,[x,h+m.joint[1]-drop,z+end*lead],
        [outboard*across,up,end*along],Math.max(across,along),1.45)
      continue
    }
    // Above the stay that crosses the after firing arc in the beam view.
    if(id==='perry'&&i===0){
      preset('Mk 75',[x,h+1.15,z+1],[3,7,11],14,1.45)
      continue
    }
    const gun=guns[id][i]
    const side=m.side?(m.side>0?'Stbd':'Port'):''
    if(id==='nimitz'){
      const location=side+(z<0?' fwd':' aft')
      const phalanx=gun==='Phalanx'
      preset(gun+' · '+location,[x,h+(phalanx?2.3:1.9),z],
        [sign*(phalanx?9:11),3.3,Math.sign(z)*(phalanx?7:6)],12,1)
      continue
    }
    const location=side?side+(asset.batteries.length===6?' '+(i%2+1):''):(z<0?'Bow':'Aft')
    const label=gun+(guns[id].indexOf(gun)===guns[id].lastIndexOf(gun)?'':' · '+(id==='udaloy'&&!side?i+1:location))
    preset(label,[x+sign*(m.side ? .8 : 0),h+(m.side?1.3:1.7),z],[sign*d,d*.44,(z>0?1:-1)*d*.62],d)
  }
  for(const {pivot,name} of asset.screws??[]){
    preset(name.replace(/(Port|Starboard|Main)Screw/,'$1 screw'),pivot,[Math.sign(pivot[0]||1)*6,2,15],12)
  }
  if(asset.pin){
    const [x,h,z,s]=asset.pin
    // Leave room below the hoist for the deep fly of I-36's 3:2 ensign.
    const [drop,across]=id==='b1'?[.36,1.86]:[.29,1.72]
    preset(root.children[1].name,[x+s*.05,h-s*drop,z+s*.46],[-s*across,s*.16,s*.36],s*3)
  }
  for(const {base:[x,h,z],turns,range:[start,end]} of asset.scanners??[]){
    // A full turn stays inside the sphere centred on the bearing at mid-height.
    const pos=root.children[0].geometry.attributes.position
    let top=h
    for(let i=start;i<end;i++)top=Math.max(top,pos.getY(i))
    const mid=(top+h)/2
    let radius=0
    for(let i=start;i<end;i++){
      radius=Math.max(radius,Math.hypot(pos.getX(i)-x,pos.getY(i)-mid,pos.getZ(i)-z))
    }
    const single=asset.scanners.length===1,air=Math.abs(turns)===1
    const distance=1.14*radius/Math.sin(T.MathUtils.degToRad(camera.fov/2))
    function bearingView(){
      // Estimate the long horizontal axis from the posed reflector. Approach
      // perpendicular to its span from the bow side to avoid the tower.
      // Only reframe on selection, so the rotation stays visible.
      let diff=0,cross=0
      for(let i=start;i<end;i++){
        const u=pos.getX(i)-x,v=pos.getZ(i)-z
        diff+=u*u-v*v
        cross+=2*u*v
      }
      const angle=Math.atan2(cross,diff)/2
      return new T.Vector3(Math.sin(angle),.27,-Math.cos(angle)).setLength(distance).toArray()
    }
    // Look past the forward tower to Perry's smaller array.
    const side=new T.Vector3(id==='perry'?1.45:-.48,.27,-1).setLength(distance)
    preset(single?'Radar':air?'Air search':'Surface search',[x,mid,z],
      single||air?bearingView:side.toArray(),radius*2,1)
  }
  if(id==='essex'||id==='casablanca'){
    const hornet=id==='essex'
    preset('Flight deck',[0,hornet?18:13.4,0],[l*.15,l*.74,0],l*.6,2.75)
    if(hornet)preset('Island',[15,29,-5],[78,26,-44],48)
    else preset('Island',[14,22,-22],[45,13,-25],30)
  }
  $('label').textContent=u.nation+'　/　'+u.role+'　/　'+l+' m'
  selected=$('angles').firstChild
  resize()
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
  // Keep at least 120 m of vertical clearance on short, wide displays.
  // Show additional sea room horizontally in that case.
  const span=Math.max(400,120*w/Math.max(180,innerHeight-280))
  elevation.left=-span/2
  elevation.right=span/2
  elevation.top=span/(2*camera.aspect)
  elevation.bottom=-elevation.top
  elevation.updateProjectionMatrix()
  $('bar').style.width=100*w/span+'px'
  selected?.click()
}
window.addEventListener('resize',resize)
resize()
$('ship').value='ticonderoga'
$('ship').onchange=change
$('scale').onchange=()=>$('angles').firstChild.click()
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
  if(dirty){r.render(scene,controls.enabled?camera:elevation);dirty=false}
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
#ruler{position:absolute;top:12px;left:16px;font:12px monospace;text-align:center;pointer-events:none}
#bar{border:solid #f2cd86;border-width:0 2px 2px;height:7px;margin-bottom:4px;box-sizing:border-box}
.scaled canvas{pointer-events:none}
canvas{display:block}small,output{color:#c1d0d7;font:12px monospace}small{margin-right:auto}
aside{position:absolute;left:16px;bottom:12px;background:#091b27b8;padding:6px 10px;border-radius:4px;pointer-events:none;font:12px monospace;line-height:1.8;text-shadow:0 1px 4px #101a22}
button,select{color:inherit;background:#172d3a;border:1px solid #3f5a69;padding:8px 11px;border-radius:4px;cursor:pointer}
button:hover,button[aria-pressed=true]{background:#f0c77c;color:#10202a}
#ship{font-size:16px;font-weight:600}input{accent-color:#f3c67c;cursor:pointer}input[type=range]{flex:1;min-width:60px}
#play{width:72px}label{white-space:nowrap}
@media(max-width:820px){header,footer,nav{padding:7px;gap:5px}#angles button{min-height:34px}button,select{padding:6px;font-size:12px}#ship{font-size:13px;max-width:100%;flex:1 1 195px}strong,small,aside span{display:none}aside{left:8px;bottom:6px;font-size:11px;padding:3px 6px}}
</style>
<header><strong>ABYSS　/　FLEET</strong><select id="ship" aria-label="Ship"></select><small id="label"></small>
<select id="lod" aria-label="Simulated detail range"><option value="near">High · under 650 m</option><option value="middle">High · 650–900 m</option><option value="far">Economy / 900 m+</option></select>
<label><input type="checkbox" id="scale"> Fixed scale</label>
<label><input type="checkbox" id="damage"> Damage</label></header>
<main id="stage"><div id="ruler" hidden><div id="bar"></div>100 m</div><aside><span id="help">Drag to orbit　·　Scroll to zoom　·　Right-drag to pan<br></span><b id="stats"></b>　/　<b id="state"></b></aside></main>
<nav id="angles" aria-label="Inspection views"></nav>
<footer><button id="play">Play</button><input id="seek" type="range" min="0" max="24" step=".01" value="0" aria-label="Patrol seconds"><output id="time"></output></footer>
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script><!--${license}--></html>`)
