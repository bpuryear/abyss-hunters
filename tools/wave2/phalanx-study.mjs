// node tools/wave2/phalanx-study.mjs Inspect.html [--carriers | --ak630 | --ak725 | --bofors]
// Embed only the ships under review. Use the game's packed meshes,
// battery clips and update loop under neutral daylight for inspection.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import hulls from '../../models/naval.json' with {type:'json'}

const bofors=process.argv.includes('--bofors')
const year=bofors?1944:1987
const ak725=!bofors&&process.argv.includes('--ak725')
const ak630=!bofors&&!ak725&&process.argv.includes('--ak630')
const carriers=!bofors&&!ak725&&!ak630&&process.argv.includes('--carriers')
const title=bofors?'40 mm Bofors':ak725?'AK-725':ak630?'AK-630':carriers?'Carrier batteries':'Phalanx'
const decks={nimitz:'Nimitz',forrestal:'Forrestal',kittyhawk:'Kitty Hawk'}
const names=bofors?{essex:'Hornet CV-12',casablanca:'Casablanca CVE-55',cimarron:'Mississinewa AO-59',lst:'LST-340'}:
  ak725?{grisha:'Grisha III',kresta1:'Kresta I',kresta2:'Kresta II'}:
  ak630?{kiev:'Kiev',kirov:'Kirov',kynda:'Groznyy · Kynda',
  kresta1:'Kresta I',kresta2:'Kresta II',grisha:'Grisha III'}:carriers?decks:{california:'California',longbeach:'Long Beach',virginia:'Virginia',
  belknap:'Belknap',leahy:'Leahy',kidd:'Kidd',...decks}
const selected=Object.fromEntries(Object.keys(names).map(id=>[id,hulls[id]]))
const license=await readFile('node_modules/three/LICENSE','utf8')
const {outputFiles}=await build({bundle:true,write:false,minify:true,plugins:[{
  name:'review',setup(plugin){
    plugin.onLoad({filter:/[/\\]models[/\\]naval\.json$/},()=>({loader:'json',contents:JSON.stringify(selected)}))
  }
}],stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {navalModel,akStations,twinStations,boforsStations} from './models/naval.js'
import {weatherHull} from './weathering.js'
import hulls from './models/naval.json' with {type:'json'}
const bofors=${bofors},ak630=${ak630},ak725=${ak725}
const get=id=>document.getElementById(id)
const canvas=get('view'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const camera=new T.PerspectiveCamera(31,1,.08,1400),scene=new T.Scene()
const orbit=new OrbitControls(camera,canvas)
orbit.enablePan=false
orbit.minDistance=1.5
orbit.maxDistance=850
scene.add(new T.HemisphereLight(0xe3f2ff,0x9f958b,1.5))
const sun=new T.DirectionalLight(0xffeed2,2.45)
scene.add(sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:1,far:120})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.012
sun.shadow.bias=-.00008
const ship=get('ship'),station=get('station'),clock=get('clock'),play=get('play')
let root,stations,time=0,playing=false,previous,dirty=true
orbit.addEventListener('change',()=>{dirty=true})
function focus(){
  const {base,side,joint,keys}=stations[station.value]
  orbit.target.fromArray(base)
  orbit.target.y+=bofors?1.34:ak630?1:ak725?1.46:2.3
  const launcher=joint?.[0]===0
  const tandem=ship.value==='longbeach'
  if(tandem){
    // Look across the aft-facing barrels from the starboard quarter.
    orbit.target.z+=joint[2]
    camera.position.set(9,3.4,5.2)
  }else if(bofors){
    // Look across the first trained bearing so the barrels separate in profile.
    if(side){
      orbit.target.x+=.32*side
      camera.position.set(3.4*side,4.42,4.45*side*Math.sign(keys[1][1]))
    }else{
      const end=Math.sign(base[2])
      orbit.target.z+=.32*end
      camera.position.set(-4.45*end,4.42,3.4*end)
    }
    if(ship.value!=='essex')camera.position.multiplyScalar(.86)
  }else if(ak725){
    // Keep the moving muzzle and the back of the skirt in frame together.
    if(side)orbit.target.x+=side
    else orbit.target.z+=1
    if(side)camera.position.set(8.6*side,3.5,7.1*side)
    else camera.position.set(7.1,3.5,8.6)
  }else if(ak630&&!side)camera.position.set(3.15,1.4,4.85)
  // Look in from the end of each pair, clear of the director between them.
  else if(ak630&&ship.value==='kresta2')camera.position.set(4.9*side,2.3,base[2]<-4?-2.6:2.6)
  else if(ak630)camera.position.set(4.85*side,1.4,-3.15*side)
  else camera.position.set((launcher?10:8)*side,launcher?3.6:2.4,(launcher?6:-7)*side)
  camera.position.multiplyScalar(Math.max(1,.82/camera.aspect)).add(orbit.target)
  sun.target.position.copy(orbit.target)
  sun.position.set(24*(side||1),23,tandem?12:ak725?15*(side||1):-12*side).add(orbit.target)
  if(bofors)sun.position.copy(camera.position).sub(orbit.target).setLength(40).add(orbit.target)
  dirty=true
  orbit.update()
}
function change(){
  if(root){
    scene.remove(root)
    for(const m of root.children){m.geometry.dispose();m.material.dispose()}
  }
  const model=ship.value
  root=navalModel({model})
  if(bofors)weatherHull(root)
  scene.add(root)
  root.children[0].castShadow=root.children[0].receiveShadow=true
  const carrier=${carriers}
  const batteries=hulls[model].batteries
  const tandem=model==='longbeach'
  stations=bofors?boforsStations(model):ak725?twinStations(model):ak630?akStations(model).slice().sort((a,b)=>a.side-b.side||a.base[2]-b.base[2])
    :tandem?batteries.slice(4):batteries.filter(m=>m.side&&(carrier||m.joint[0]!==0))
  station.replaceChildren(...stations.map(({side,base,joint},i)=>new Option(
    tandem?(i===0?'Centreline · aft':'Centreline · forward'):
    (bofors?(i+1)+' · ':carrier?(joint[0]===0?'Mk 29 · ':'Phalanx · '):'')+
    (!side?'Centreline':side>0?'Starboard':'Port')+' · '+(base[1]>(bofors?20:24)?'island':base[2]<0?'forward':'aft')+
    (ak630&&stations.length>2?' '+(i%2+1):'')+(ak630&&!joint?' · stowed':''),i)))
  station.value=bofors||tandem?0:stations.findIndex(m=>(ak630||ak725?m.side!==-1:m.side>0)&&(!carrier||m.joint[0]===0))
  focus()
}
function resize(){
  dirty=true
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  camera.aspect=canvas.clientWidth/canvas.clientHeight
  camera.updateProjectionMatrix()
}
function run(on){
  playing=on
  play.textContent=on?'Pause':'Play'
}
play.onclick=()=>run(!playing)
clock.oninput=()=>{run(false);time=Number(clock.value);dirty=true}
ship.onchange=change
station.onchange=get('home').onclick=focus
window.onresize=resize
resize()
change()
renderer.setAnimationLoop(now=>{
  if(playing)time=(time+Math.min(.1,(now-(previous??now))/1000))%12
  previous=now
  if(!playing&&!dirty)return
  dirty=false
  if(playing)clock.value=time
  get('read').textContent=time.toFixed(2)+' s'
  root.userData.animateDeck(time,0,false,true,false)
  root.userData.animate?.(time)
  renderer.render(scene,camera)
})
`}})
await writeFile(process.argv[2],`<!doctype html><html lang=en><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<title>ABYSS · ${title} ${year}</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#e6eeee;background:#0a181f;font:15px system-ui;display:flex;flex-direction:column;height:100dvh}
header,footer{display:flex;align-items:center;gap:10px;padding:14px 4vw;flex-wrap:wrap}strong{letter-spacing:.12em;margin-right:auto;font-size:14px}
span,output{color:#f0cb8a}canvas{display:block;min-height:0;width:100%;flex:1;background:linear-gradient(#668699,#c5d8dc 68%,#dee2da)}
button,select{padding:9px 12px;border-radius:4px;border:1px solid #48606a;background:#192f39;color:inherit;font:inherit}
#play{background:#e8c689;color:#0b2029;width:78px}input{flex:1;min-width:60px;accent-color:#ebc585}
output{font:14px monospace;width:64px}small{color:#aec3ce}
@media(max-width:700px){strong{width:100%}header,footer{padding:10px;gap:6px}button,select{font-size:13px}small{display:none}}
</style>
<header><strong>ABYSS &nbsp; <span>${title.toUpperCase()} · ${year}</span></strong>
<select id=ship aria-label=Ship>${Object.entries(names).map(([id,n])=>'<option value="'+id+'">'+(ak630||ak725||id==='lst'?'':'USS ')+n+'</option>').join('')}</select>
<select id=station aria-label=Station></select><button id=home>Recenter</button></header>
<canvas id=view aria-label="3D ship inspection"></canvas>
<footer><button id=play>Play</button><input id=clock type=range min=0 max=12 step=.01 value=0 aria-label="Animation time">
<output id=read>0.00 s</output><small>Drag to orbit · Scroll to zoom</small></footer>
<script>${outputFiles[0].text}</script><!--${license}--></html>`)
