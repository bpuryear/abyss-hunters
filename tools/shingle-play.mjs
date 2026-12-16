// node tools/shingle-play.mjs --before
// node tools/shingle-play.mjs
// OUT chooses an output directory. BEFORE chooses the baseline report directory.
// FILM=1 adds four seconds of sampled beam motion at 12 fps.
// Exercise the same Norwegian patrol and mouse orbits as tools/kelp219.mjs.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {relative} from 'node:path'
import assert from 'node:assert/strict'
const baseline='36b2369c908e9ee305b84dc6be4d44a4f79f9519'
const before=process.argv.includes('--before')
const priorDir=process.env.BEFORE||'results/shingle/before'
const out=process.env.OUT||(before?priorDir:'results/shingle/after')
const viewport={width:1440,height:900}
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
window.fixture={pose,hullFloor,bed:bed.id}
const canvas=document.createElement('canvas')
document.body.style.margin='0'
canvas.style.cssText='width:1440px;height:900px;display:block'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
draw.followBoat=true
let stats
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  // A new instanced mesh starts at its full allocated count. Appending
  // before resetting that count silently drops writes past the buffer.
  scene.traverseVisible(mesh=>{
    if(mesh.isInstancedMesh&&mesh.count>mesh.instanceMatrix.count){
      throw Error('Instance count '+mesh.count+' exceeds capacity '+mesh.instanceMatrix.count)
    }
  })
  const {calls,triangles}=renderer.info.render
  const eye=camera.position
  const x=s.x+eye.x,y=s.y-eye.z
  stats={x,y,depth:s.depth+2.3-eye.y,bedDepth:-bed.elevation(x,y),calls,triangles}
}
let wall=0
window.renderFrame=t=>{
  s.time=t
  stats=null
  draw(s,t,false,null,0,wall,true)
  wall+=10
  if(!stats)throw Error("Missing patrol draw")
  return {t,...stats,buffer:[canvas.width,canvas.height],glError:canvas.getContext('webgl2').getError()}
}
window.renderFrame(0)
`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true,
 plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/\.(js|json)$/},({path})=>{
   if(!path.includes('/node_modules/'))return {loader:path.endsWith('.json')?'json':'js',contents:execFileSync('git',['show',baseline+':'+relative(process.cwd(),path)],{maxBuffer:32*1024*1024})}
 })}}]:[]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={viewport,browser:browser.version(),source:before?baseline:'working tree',bundle:hash(bundle.contents),frames:[],errors:[]}
try{
 const page=await browser.newPage({viewport})
 page.on('pageerror',e=>log.errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 await page.addScriptTag({content:bundle.text})
 log.fixture=await page.evaluate(()=>window.fixture)
 for(const [name,dx,dy,t] of [['quarter',0,-48,0],['beam',102,0,0],['paused',0,0,0],['beam2',0,0,2],['beam4',0,0,4],['stern',261,0,0]]){
   if(dx||dy){
     await page.mouse.move(400,320)
     await page.mouse.down()
     await page.mouse.move(400+dx,320+dy)
     await page.mouse.up()
   }
   const readout=await page.evaluate(t=>window.renderFrame(t),t)
   const sha256=hash(await page.screenshot({path:out+'/'+name+'.jpg',quality:90}))
   console.log(name,readout)
   log.frames.push({name,...readout,sha256})
   if(name==='paused'&&process.env.FILM==='1'){
     log.motion=[]
     for(let i=0;i<48;i++){
       const frame=await page.evaluate(t=>window.renderFrame(t),i/12)
       assert.equal(frame.glError,0)
       const file='frame-'+String(i).padStart(3,'0')+'.jpg'
       const jpeg=await page.screenshot({path:out+'/'+file,quality:92})
       log.motion.push({...frame,file,sha256:hash(jpeg)})
     }
     assert.equal(new Set(log.motion.map(f=>f.sha256)).size,48)
   }
   assert.deepEqual(readout.buffer,[viewport.width,viewport.height])
   assert.ok(readout.calls>0&&readout.triangles>0)
   assert.ok(Math.abs(readout.bedDepth-readout.depth-3)<.001)
   assert.ok(!readout.glError&&readout.depth>0&&readout.bedDepth>15&&readout.bedDepth<25)
 }
 assert.equal(new Set(log.frames.map(f=>f.sha256)).size,5)
 assert.equal(log.frames[1].sha256,log.frames[2].sha256,'paused redraw')
 if(!before){
   const prior=JSON.parse(await readFile(priorDir+'/report.json','utf8'))
   assert.ok(prior.passed&&prior.source===baseline)
   assert.deepEqual(log.fixture,prior.fixture)
   const poses=r=>r.frames.map(({sha256,calls,triangles,...pose})=>pose)
   assert.deepEqual(poses(log),poses(prior))
   log.delta=log.frames.map(({name,calls,triangles,sha256},i)=>{
     const old=prior.frames[i]
     return {name,calls:calls-old.calls,triangles:triangles-old.triangles,changed:sha256!==old.sha256}
   })
   console.table(log.delta)
   assert.ok(log.delta.every(d=>d.calls>=2&&d.calls<=4&&d.changed&&d.triangles>0),'missing an instanced group in the fixture')
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
