// Run from the project root. OUT=results/scale87 node tools/scale87.mjs
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const require=createRequire(process.cwd()+'/package.json')
const {build}=require('esbuild'),{chromium}=require('playwright-core')
const out=process.env.OUT||'results/scale87',viewport={width:960,height:540}
const hash=b=>createHash('sha256').update(b).digest('hex')
await mkdir(out,{recursive:true})
const hold=process.argv.includes('--hold')
const probe=`
import * as T from 'three'
import {startEncounter} from './planner.js'
import {createOcean} from './ocean.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {waterColumn} from './pressure.js'
import {watchView} from './watch-view.js'
import {surfaceLine} from './hull-water.js'
const canvas=document.createElement('canvas')
document.body.style.margin='0'
canvas.style.cssText='width:100vw;height:100vh;display:block'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
let camera,s
T.Scene.prototype.onBeforeRender=function(renderer,scene,c){
 const {x,y,z}=c.position
 camera={x,y,z,distance:c.position.length(),depth:s.depth+surfaceLine-y,fov:c.fov,near:c.near,far:c.far}
}
window.begin=depth=>{
 s=startEncounter(1987,false,0,true,'ocean207-2','manual')
 Object.assign(s,{depth,targetDepth:depth,speed:16,targetSpeed:16})
 order(s,'heading',126)
 draw.reset()
 if(${hold})draw.holdView(true)
 draw.followBoat=true
 draw.preset('quarter',true)
 draw.sample(s)
}
window.photoCheck=()=>{
 const yaw=()=>Math.atan2(camera.x,camera.z)
 const follow=yaw()
 draw.holdView(false)
 draw.photo(true)
 draw.followBoat=false
 window.take(s.time)
 const free=yaw()
 draw.preset('beam',true)
 window.take(s.time)
 const beam=yaw()
 draw.photo(false,true)
 draw.followBoat=true
 window.take(s.time)
 return {follow,free,beam,kept:yaw()}
}
window.take=t=>{
 while(s.time<t&&!s.result){step(s);respond(s);draw.sample(s)}
 if(s.result)throw Error('Unexpected patrol end')
 draw(watchView(s),s.time,false,null,0,s.time,true,false,0,undefined,0,undefined,false,1)
 const {floor,clearance}=waterColumn(s)
 const {x,y,depth,heading,speed,targetHeading}=s
 return {view:draw.viewAngle,t:s.time,x,y,depth,heading,speed,targetHeading,floor,clearance,camera,glError:canvas.getContext('webgl2').getError()}
}
`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,write:false,minify:true,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={hold,viewport,browser:browser.version(),bundle:hash(bundle.contents),seed:1987,mode:'ocean207-2',preset:'quarter submerged',method:'Identical synthetic initial positions and 16 kn speeds, depths 24 and 80 m. Manual heading 036 to 126. One-second simulation ticks and trail samples, 2 s captures. Camera local metres relative to boat origin. Renderer fixture only, no HUD or FPS measurement.',runs:[],errors:[]}
try{
 const p=await browser.newPage({viewport})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
 await p.addScriptTag({content:bundle.text})
 for(const depth of [24,80]){
   const frames=[]
   report.runs.push({depth,frames})
   await p.evaluate(d=>window.begin(d),depth)
   let distance=0
   for(let t=0;t<=12;t+=2){
     const f=await p.evaluate(t=>window.take(t),t)
     const prev=frames.at(-1)
     if(prev)distance+=Math.hypot(f.x-prev.x,f.y-prev.y)
     const file='depth-'+depth+'-'+String(t).padStart(2,'0')+'.jpg'
     const sha256=hash(await p.screenshot({path:out+'/'+file,quality:86}))
     frames.push({...f,file,sha256,sampledTrack:distance})
     console.log(file,f.heading,f.clearance,f.camera.distance)
     assert.equal(f.t,t)
     assert.equal(f.depth,depth)
     assert.equal(f.speed,16)
     assert.ok(f.clearance>0&&f.camera.depth>0)
     assert.equal(f.glError,0)
     if(depth===80){
       const a=report.runs[0].frames.at(t/2)
       assert.equal(a.heading,f.heading)
       assert.equal(a.camera.fov,f.camera.fov)
       assert.ok(Math.abs(a.camera.distance-f.camera.distance)<.01)
     }
   }
   assert.ok(frames.at(-1).heading>frames[0].heading&&distance>80)
   const angles=await p.evaluate(()=>window.photoCheck())
   report.runs.at(-1).angles=angles
   const bob=.025*Math.sin(12*.24)
   // Submerged quarter starts at 2.34 radians. A rigid follow would
   // preserve this angle apart from bob, even during the 20° turn.
   const lag=(angles.follow-2.34-bob)*180/Math.PI
   if(hold)assert.ok(frames.every(f=>f.view===frames[0].view),'Compass drift')
   else assert.ok(lag>10&&lag<=14.001,'Unexpected turn offset '+lag)
   assert.ok(Math.abs(angles.follow-angles.free)<1e-6)
   assert.ok(Math.abs(angles.beam-Math.PI/2-bob)<1e-6)
   assert.ok(Math.abs(angles.kept-angles.beam)<1e-6)
 }
 assert.deepEqual(report.errors,[])
 report.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
