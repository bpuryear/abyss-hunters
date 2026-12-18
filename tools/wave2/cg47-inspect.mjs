// Build the offline inspection sheet from the animated GLB, never from a
// second copy of the runtime mesh. No game dependencies on this viewer.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const [source,output]=process.argv.slice(2)
const data=await readFile(source,'base64')
const license=await readFile('node_modules/three/LICENSE','utf8')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,700)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
$('stage').append(renderer.domElement)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=2
controls.maxDistance=560
controls.enableDamping=true
controls.dampingFactor=.12
scene.add(new T.HemisphereLight(0xcce4ff,0x938c83,1.62))
const light=new T.DirectionalLight(0xffefd6,2.52)
light.position.set(60,100,-45)
light.castShadow=true
light.shadow.mapSize.set(2048,2048)
light.shadow.normalBias=.025
Object.assign(light.shadow.camera,{left:-94,right:94,bottom:-94,top:94,near:1,far:320})
light.shadow.camera.updateProjectionMatrix()
scene.add(light)
const rim=new T.DirectionalLight(0x9ddfff,1.66)
rim.position.set(-60,28,30)
scene.add(rim)
const poses={
 'Profile':[[0,12,0],[212,31,-52]],
 'Port quarter':[[0,14,0],[-174,51,110]],
 'Mk 45':[[0,9.6,-57],[11.6,13,-65]],
 'Mk 26':[[0,9,-42],[9,13,-49]],
 'Bridge':[[0,19,-27],[30,31,-54]],
 'Mainmast':[[0,30,6],[-46,39,48]],
 'Flight deck':[[0,8,48],[25,22,66]],
 'Stern':[[0,6,70],[-29,17,87]]
}
let selected='Profile'
function preset(name){
  selected=name
  const [target,eye]=poses[name]
  controls.target.fromArray(target)
  camera.position.fromArray(eye)
  if(camera.aspect<1.65)camera.position.lerp(controls.target,1-1.65/camera.aspect)
  controls.update()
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
window.addEventListener('resize',resize)
resize()
new GLTFLoader().parse(Uint8Array.from(atob($('glb').textContent),c=>c.charCodeAt(0)).buffer,'',g=>{
  g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  scene.add(g.scene)
  const mixer=new T.AnimationMixer(g.scene)
  mixer.clipAction(g.animations[0]).play()
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,last=performance.now()
  const label=()=>$('play').textContent=playing?'Pause':'Play'
  label()
  $('play').onclick=()=>{playing=!playing;label()}
  $('seek').oninput=e=>{playing=false;t=+e.target.value;label()}
  $('status').hidden=true
  renderer.setAnimationLoop(now=>{
    if(playing)t=(t+Math.min(.1,(now-last)/1000))%12
    last=now
    $('time').textContent=t.toFixed(2)+' / 12 s'
    $('seek').value=t
    mixer.setTime(t)
    controls.update()
    renderer.render(scene,camera)
  })
},e=>{$('status').textContent=e.message})
`},bundle:true,minify:true,write:false,format:'iife'})
await writeFile(output,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Project Abyss · USS Ticonderoga</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#e4ecef;background:#0b161d;font:14px system-ui;display:flex;flex-direction:column;height:100dvh}
header,footer{padding:16px 3vw;display:flex;align-items:center;gap:1.2em}
header{border-bottom:1px solid #31414c}strong{font:600 13px monospace;letter-spacing:.14em;color:#e8b96d}
h1{font:500 clamp(17px,2.2vw,26px) Georgia;margin:0}small{margin-left:auto;color:#a5b9c2}
main{flex:1;min-height:1px;position:relative;background:radial-gradient(ellipse at 50% 43%,#43525b,#1c2b36 58%,#101e27)}
#status{position:absolute;left:5%;top:5%}nav{display:flex;justify-content:center;flex-wrap:wrap;padding:12px 0 0;gap:6px}
button{color:inherit;border:1px solid #41535d;border-radius:3px;background:#162832;padding:9px 14px;cursor:pointer}
button[aria-pressed=true],button:hover{color:#111c24;background:#e8b96d}
input{flex:1;min-width:30px;accent-color:#e8b96d;cursor:pointer}output{font:13px monospace}
@media(max-width:740px){small{display:none}button{padding:6px 8px}strong{font-size:10px}}
</style>
<header><strong>ABYSS　/　CG-47</strong><h1>USS Ticonderoga</h1><small>1987　·　Drag to orbit　 /　 Scroll to zoom</small></header>
<main id="stage"><span id="status">Loading the cruiser…</span></main>
<nav id="angles" aria-label="Camera"></nav>
<footer><button id="play">Pause</button><input aria-label="Clip time" type="range" id="seek" min="0" max="12" step=".01" value="0"><output id="time"></output></footer>
<script type="application/octet-stream" id="glb">${data}</script>
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>
<pre hidden>${license}</pre></html>`)
