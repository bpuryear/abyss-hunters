// node tools/wave2/cvn68-inspect.mjs source.glb out.html [kidd]
// The original GLB and all viewer code travel together for file:// review.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

const [source,output,model='nimitz']=process.argv.slice(2)
if(!['nimitz','kidd'].includes(model))throw Error('Unknown model '+model)
const kidd=model==='kidd'
const title=kidd?'USS Kidd':'USS Nimitz'
const data=await readFile(source,'base64')
const license=await readFile('node_modules/three/LICENSE','utf8')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,4000)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
$('stage').append(renderer.domElement)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=2
controls.maxDistance=3500
let dirty=true
controls.addEventListener('change',()=>dirty=true)

scene.add(new T.HemisphereLight(0xd4e8ff,0x958e86,1.55))
const sun=new T.DirectionalLight(0xffefd6,2.45)
sun.position.set(160,240,-110)
sun.castShadow=true
// Align the long edge of the shadow map with the keel.
const shadow=sun.shadow, size=Math.min(renderer.capabilities.maxTextureSize,
  matchMedia('(pointer:coarse)').matches?2048:4096)
shadow.mapSize.set(size/2,size)
shadow.normalBias=.035
shadow.camera.up.set(0,0,1)
Object.assign(shadow.camera,${kidd}?{left:-50,right:50,bottom:-101,top:101,near:135,far:450}:{left:-90,right:90,bottom:-190,top:190,near:90,far:490})
shadow.camera.updateProjectionMatrix()
scene.add(sun)
const fill=new T.DirectionalLight(0xaedcff,1.5)
fill.position.set(-80,34,52)
scene.add(fill)

// Station views use eye offsets in metres. Whole-ship views fit the hull
// envelope and the island separately so the high mast doesn't pad both ends.
const kidd=${kidd}
const poses=kidd?{
 'Profile':[[0,17,0],[1,.055,0],true],
 'Port quarter':[[0,13,7],[-1,.38,.72],true],
 'Overhead':[[0,9,0],[-.0001,1,0],true],
 'Bow':[[0,10,-9],[1,.38,-.74],true],
 'Mk 45':[[0,9,-51.6],[16,6,-10]],
 'Mk 26':[[0,9,-36],[-14,7,-11]],
 'Bridge':[[0,17,-25],[-25,11,-30]],
 'Fore Phalanx':[[6.24,20.7,-22],[10,5,10]],
 'Masts':[[0,31,-6],[-61,12,-41]],
 'Waist':[[0,14,-1],[15,26,11]],
 'Boats':[[0,13,15],[-30,9,12]],
 'Aft Phalanx':[[-6.24,19,30],[-10,4,7]],
 'Flight deck':[[0,9,46],[-29,22,20]]
}:{
 'Profile':[[0,22,0],[1,.045,0],true],
 'Port quarter':[[0,15,10],[-1,.53,.72],true],
 'Overhead':[[0,20,0],[-.0001,1,0],true],
 'Catapults':[[0,20,-110],[-52,86,-70]],
 'Island':[[26,45,25],[97,15,-71]],
 'Radar tower':[[26,43,51],[40,8,38]],
 'F-14s':[[16,21,107],[-38,22,24]],
 'E-2':[[11,22,66],[-22,13,-18]],
 'Phalanx':[[-42.8,16.5,65],[-11,4,-6]],
 'Mk 29':[[26,16.6,-102],[12,5,8]],
 'Aft gallery':[[34,16.5,124],[19,7,11]]
}
let selected='Port quarter'
function preset(name){
  selected=name
  const [target,offset,whole]=poses[name]
  controls.target.fromArray(target)
  const back=new T.Vector3().fromArray(offset)
  if(name==='Overhead' && camera.aspect<1)back.set(0,1,.0001)
  if(whole){
    back.normalize()
    const right=new T.Vector3().crossVectors(camera.up,back).normalize()
    const up=new T.Vector3().crossVectors(back,right)
    const slope=Math.tan(T.MathUtils.degToRad(camera.fov/2))
    let distance=0
    for(const [xs,ys,zs] of (kidd?[
      [[-9,9],[-8,10],[-86,86]],[[-11,11],[9,24],[-34,34]],[[-11,11],[20,51],[-14,26]]
    ]:[
      [[-47,47],[-11,26],[-167,167]],[[14,39],[20,78],[0,60]]
    ]))for(const x of xs)for(const y of ys)for(const z of zs){
      const p=new T.Vector3(x,y,z).sub(controls.target)
      const extent=Math.max(Math.abs(p.dot(right))/camera.aspect,Math.abs(p.dot(up)))
      distance=Math.max(distance,p.dot(back)+1.08*extent/slope)
    }
    back.multiplyScalar(distance)
  }else back.multiplyScalar(Math.max(1,1.42/camera.aspect))
  camera.position.copy(controls.target).add(back)
  controls.update()
  dirty=true
  for(const b of $('angles').children)b.setAttribute('aria-pressed',b.textContent===name)
}
for(const name of Object.keys(poses)){
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>preset(name)
  $('angles').append(b)
}
function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage')
  renderer.setSize(w,h)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  preset(selected)
}
new ResizeObserver(resize).observe($('stage'))
resize()

function load(g){
  g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  scene.add(g.scene)
  const mixer=new T.AnimationMixer(g.scene)
  const clip=g.animations[0]
  if(!clip)throw Error('Expected an animated GLB')
  mixer.clipAction(clip).play()
  const duration=clip.duration,seek=$('seek'),play=$('play')
  seek.max=duration
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,last=performance.now()
  function setPlaying(value){
    playing=value
    play.textContent=playing?'Pause':'Play'
    last=performance.now()
    dirty=true
  }
  setPlaying(playing)
  play.onclick=()=>setPlaying(!playing)
  seek.oninput=()=>{setPlaying(false);t=Number(seek.value)}
  $('status').hidden=true
  renderer.setAnimationLoop(now=>{
    if(!playing&&!dirty)return
    if(playing)t=(t+Math.max(0,Math.min(.1,(now-last)/1000)))%duration
    last=now
    $('time').textContent=t.toFixed(2)+' / '+duration.toFixed(2)+' s'
    seek.value=t
    mixer.setTime(t)
    renderer.render(scene,camera)
    dirty=false
  })
}
const raw=atob($('glb').textContent), bytes=new Uint8Array(raw.length)
for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
$('glb').remove()
new GLTFLoader().parseAsync(bytes.buffer,'').then(load).catch(e=>{$('status').textContent=e.message})
`},bundle:true,minify:true,write:false,format:'iife'})

await writeFile(output,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Project Abyss · ${title}</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#e4ecef;background:#0b161d;font:14px system-ui;display:flex;flex-direction:column;height:100dvh}
header,footer{padding:14px 3vw;display:flex;align-items:center;gap:1.2em}
header{border-bottom:1px solid #31414c}
strong{font:600 13px monospace;letter-spacing:.14em;color:#e8b96d}
h1{font:500 clamp(18px,2.2vw,26px) Georgia;margin:0}
small{margin-left:auto;color:#b4c8d2}
main{flex:1;min-height:130px;position:relative;background:radial-gradient(ellipse at 50% 43%,#485a65,#1c2b36 62%,#101e27)}
canvas{display:block;position:absolute;inset:0}
#status{position:absolute;left:5%;top:5%}
nav{display:flex;justify-content:center;flex-wrap:wrap;padding:12px 2vw 0;gap:6px}
button{color:inherit;border:1px solid #41535d;border-radius:4px;background:#162832;padding:10px 13px;cursor:pointer}
button[aria-pressed=true]{color:#111c24;background:#e8b96d}
button:hover{border-color:#e8b96d}
#play{width:74px}
input{flex:1;min-width:30px;accent-color:#e8b96d;cursor:pointer;height:32px}
output{font:13px monospace;min-width:15ch;text-align:right}
@media(max-width:740px),(max-height:500px){
small{display:none}button{padding:9px 8px}strong{font-size:10px}
header,footer{gap:8px;padding:6px 3vw}nav{padding-top:6px;gap:4px}
output{font-size:11px}}
@media(max-height:500px){nav{flex-wrap:nowrap;overflow-x:auto;justify-content:start}button{white-space:nowrap}}
</style>
<header><strong>ABYSS　/　${kidd?'DDG-993':'CVN-68'}</strong><h1>${title}</h1><small>1987　·　Drag to orbit　 /　 Scroll to zoom　 /　 Right drag to pan</small></header>
<main id="stage"><span id="status">Loading the ship…</span></main>
<nav id="angles" aria-label="Camera"></nav>
<footer><button id="play">Pause</button><input aria-label="Clip time in seconds" type="range" id="seek" min="0" step=".01" value="0"><output id="time"></output></footer>
<script type="application/octet-stream" id="glb">${data}</script>
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>
<pre hidden>${license}</pre></html>`)
