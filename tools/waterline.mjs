// From the repo root, run node tools/waterline.mjs --before, then without --before.
// The drag path follows tools/kelp219.mjs with finer sampling near the crest.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {relative} from 'node:path'
import assert from 'node:assert/strict'
const require=createRequire(process.cwd()+'/package.json')
const {build}=require('esbuild')
const {chromium}=require('playwright-core')
// --sweep holds the wave phase through a series of depth changes.
// Add --whole-eye for the previous renderer at the identical free orbit.
const sweep=process.argv.includes('--sweep')
const whole=process.argv.includes('--whole-eye')
const edgeBefore=process.argv.includes('--edge-before')
const baseline=whole?'4eba3be7':edgeBefore?'30c1b76403e8d0b40eab2edca3c11afddfc2df93':'36b2369c908e9ee305b84dc6be4d44a4f79f9519'
const before=whole||edgeBefore||process.argv.includes('--before')
const economy=process.env.ECO==='1'
const film=process.env.FILM==='1'
assert.ok(!whole||sweep,'--whole-eye requires --sweep')
assert.ok(!sweep||(!film&&!edgeBefore&&!process.argv.includes('--before')))
const out=process.env.OUT||'results/waterline/'+(sweep?(whole?'whole':'sweep'):edgeBefore?'edge-before':before?'before':'after')+(economy?'-eco':'')+(film?'-film':'')
const viewport={width:1280,height:720}
const hash=b=>createHash('sha256').update(b).digest('hex')
await mkdir(out,{recursive:true})
const probe=`
import * as T from 'three'
import {startEncounter} from './planner.js'
import {createOcean} from './ocean.js'
import {regionalBed} from './regional-bed.js'
import {sampleHull} from './footprint.js'
import {keel} from './seabed.js'
const s=startEncounter(1987,false,0,true,'ocean165-2','manual')
const bed=regionalBed(s)
const pose={x:-11125,y:-27700,depth:9,heading:0}
Object.assign(s,pose,{targetDepth:9,targetHeading:0,speed:0})
const hullFloor=sampleHull(bed,s.x,s.y,0).floor
if(!(hullFloor>=s.depth+keel&&hullFloor<=25&&hullFloor>=15&&bed.id==='gebco26-2-0'))throw Error('Invalid fixture')
window.fixture={pose,hullFloor,bed:bed.id,storm:s.storm}
const canvas=document.createElement('canvas')
document.body.style.margin='0'
canvas.style.cssText='width:1280px;height:720px;display:block'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
// The recent follow camera deliberately keeps the eye submerged. Test the
// same free orbit and preserve the original historical camera path.
draw.followBoat=${before&&!sweep}
let eye,wet,wall=0
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){eye=camera.position.clone()
  const sky=scene.children.find(o=>o.material?.uniforms?.regionalSea)
  wet=sky.material.uniforms.wetEye?.value??(eye.y<s.depth+2.3)
}
window.renderFrame=(t,delta=0)=>{
  s.depth=pose.depth+delta
  s.time=t
  draw(s,t,${economy},null,0,wall,true)
  wall+=10
  const gl=canvas.getContext('webgl2')
  // Sample a band just below the stern, above the coarse coast. Read before
  // compositing to avoid JPEG artifacts. The old sky fill is near #957662.
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const data=new Uint8Array(w*30*4)
  gl.readPixels(0,Math.round(h*.28),w,30,gl.RGBA,gl.UNSIGNED_BYTE,data)
  let tanPixels=0
  for(let i=0;i<data.length;i+=4){
    if(Math.abs(data[i]-149)<=8&&Math.abs(data[i+1]-118)<=8&&Math.abs(data[i+2]-98)<=8)tanPixels++
  }
  return {t,wet,x:s.x+eye.x,y:s.y-eye.z,depth:s.depth+2.3-eye.y,buffer:[w,h],tanPixels,glError:gl.getError()}
}
window.renderFrame(0)
`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true,
 plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/\.js(?:on)?$/},({path})=>{
   if(!path.includes('/node_modules/'))return {loader:path.endsWith('.json')?'json':'js',contents:execFileSync('git',['show',baseline+':'+relative(process.cwd(),path)],{maxBuffer:32*1024*1024})}
 })}}]:[]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={viewport,economy,browser:browser.version(),source:before?baseline:'working tree',bundle:hash(bundle.contents),frames:[],errors:[]}
try{
 const page=await browser.newPage({viewport})
 page.on('pageerror',e=>log.errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 await page.addScriptTag({content:bundle.text})
 log.fixture=await page.evaluate(()=>window.fixture)
 const draw=t=>page.evaluate(t=>window.renderFrame(t),t)
 for(const [dx,dy] of [[0,-48],[102,0],[261,0]]){
   await page.mouse.move(400,320)
   await page.mouse.down()
   await page.mouse.move(400+dx,320+dy)
   await page.mouse.up()
   await draw(0)
 }
 await page.mouse.move(400,320)
 await page.mouse.down()
 // The 24 fps sequence skips the final millimetres of the crossing.
 // Bracket the switch on either side, down to submillimetre gaps.
 // The longer swell now breaks across the free camera one pixel lower.
 if(sweep){
   await page.mouse.move(400,363)
   // Same orbit as the crest. Hold the wave phase while moving Sable up
   // and down relative to the lens. End with a rapid return both ways.
   const phase=economy?.75155:1.16755
   const offsets=[-.24,-.15,-.08,-.04,-.02,0,.02,.04,.08,.15,.24,.04,-.08,-.24,.24]
   for(const [i,delta] of offsets.entries()){
     const result=await page.evaluate(([t,d])=>window.renderFrame(t,d),[phase,delta])
     assert.equal(result.glError,0)
     const file='sweep-'+String(i).padStart(2,'0')+'.jpg'
     const sha256=hash(await page.screenshot({path:out+'/'+file,quality:92}))
     log.frames.push({file,...result,delta,sha256})
     console.log(file,delta,result.depth,result.wet)
   }
   await page.mouse.up()
   assert.equal(log.frames[0].wet,false)
   assert.equal(log.frames[10].wet,true)
   assert.equal(log.frames[13].wet,false)
   assert.equal(log.frames[14].wet,true)
 }else{
   const rise=before?44:43
   const edge=before?(economy?[.840,.8414,.8416,.842]:[1.176,1.1773,1.1775,1.178]):
     economy?[.751,.7514,.7517,.753]:[1.166,1.1674,1.1677,1.169]
   for(const dy of film?[rise]:[37,38,41,42,43,44,45,46,60]){
     await page.mouse.move(400,320+dy)
     // Include the last covered frame and first uncovered frame at 24 fps.
     const crossing=economy?(before?21:19):29
     const times=film?Array.from({length:46},(_,i)=>i/24):
       dy===rise?[0,(crossing-1)/24,...edge,crossing/24,2,4]:dy===41?[0,2]:[0]
     for(const t of times){
       const result=await draw(t)
       assert.equal(result.glError,0)
       const file=film?'frame-'+String(Math.round(t*24)).padStart(3,'0')+'.jpg':'rise-'+dy+(t?'-t'+t:'')+'.jpg'
       const sha256=hash(await page.screenshot({path:out+'/'+file,quality:86}))
       log.frames.push({file,...result,sha256})
       console.log(file,result.depth,result.tanPixels,result.wet)
     }
   }
   await page.mouse.up()
   const crest=film?log.frames[0]:log.frames.find(f=>f.file==='rise-'+rise+'.jpg')
   assert.ok(Math.abs(crest.depth+(before?1.373:.6915))<.01)
   if(!film)assert.ok(log.frames[0].depth>3&&log.frames.at(-1).depth<0)
   const band=crest.buffer[0]*30
   assert.ok(before&&!edgeBefore?crest.tanPixels>.8*band:crest.tanPixels<.05*band,'Check sky fill below the crest at rise-'+rise)
   if(edgeBefore&&!film){
     const leak=log.frames.find(f=>f.t===edge[2])
     assert.ok(!leak.wet&&leak.tanPixels>.5*band,'Expected a visible hole on the first dry sample')
   }
   if(!before){
     for(const f of log.frames){
       // At 2 s a trough uncovers the eye even below mean sea level.
       // The next crest covers the eye again at 4 s. At 44 px only the
       // more coarsely sampled crest covers the eye at the start.
       const dy=film?rise:parseInt(f.file.slice(5))
       const wet=dy===rise?f.t<=edge[1]||f.t===4:f.t===0&&dy<=(economy?44:43)
       assert.equal(f.wet,wet,f.file)
       assert.ok(f.tanPixels<.05*band,f.file)
     }
   }
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
