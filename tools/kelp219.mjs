// --before renders pinned 0.218 or the BASE ref. Without --before use working sources.
// OUT=results/kelp/close CLOSE=1 node tools/kelp219.mjs for three planted foreground views.
// Add FILM=1 to sample the last close orbit for five seconds at 16 fps.
// PULLBACK=1 also rolls the camera away through the 25 m plant transition.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {relative} from 'node:path'
import assert from 'node:assert/strict'
const baseline=process.env.BASE||'5039d7ebac81a21a01ae69ea77b5db1e0384a3b1'
const before=process.argv.includes('--before')
// ADAPTIVE=1 OUT=results/kelp/adaptive to cycle motion caps in each close view.
const adaptive=process.env.ADAPTIVE==='1'
const close=adaptive||process.env.CLOSE==='1'
const film=process.env.FILM==='1'
const pullback=film&&process.env.PULLBACK==='1'
if(film)assert.ok(close,'FILM=1 requires CLOSE=1')
const out=process.env.OUT||(close?'results/kelp/close':'docs/evidence/core219/'+(before?'before':'play'))
const viewport=close?{width:1440,height:900}:{width:1280,height:720}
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
${pullback?`
import {kelpSites} from './kelp.js'
// The form seed follows the same foreground spire across planting revisions.
const spire=kelpSites(bed,s.x,s.y).find(p=>p.form===.458095335168764)
if(!spire)throw Error('Missing foreground spire')
window.spire={x:spire.x,y:-spire.z,depth:-spire.y}
`:''}
const canvas=document.createElement('canvas')
document.body.style.margin='0'
canvas.style.cssText='width:${viewport.width}px;height:${viewport.height}px;display:block'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
// Keep the close orbits in follow. Free the camera for the surface crossing
// so the shallow-dive pitch limit cannot keep it under the waves.
draw.followBoat=true
window.releasePitch=()=>{draw.followBoat=false}
let eye,world
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  eye=camera.position.clone()
  world=scene
}
let wall=0
window.renderFrame=(t,cap,eco=false,paused=false)=>{
  s.time=t
  draw.motionWidth=cap
  draw(s,t,eco,null,0,wall,!cap,paused)
  wall+=10
  const x=s.x+eye.x,y=s.y-eye.z
  return {t,x,y,depth:s.depth+2.3-eye.y,bedDepth:-bed.elevation(x,y),glError:canvas.getContext('webgl2').getError()}
}
window.step=(cap,mode,t=0)=>{
  const pose=window.renderFrame(t,cap,mode==='eco',mode==='pause')
  const draws=[]
  world.traverseVisible(m=>{
    if(m.isInstancedMesh&&m.geometry.attributes.habit){
      draws.push({count:m.count,triangles:m.geometry.index.count/3*m.count})
    }
  })
  return {...pose,width:canvas.width,draws}
}
window.renderFrame(0)
`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true,
 plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/\.js(?:on)?$/},({path})=>{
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
 // Drag the standard low orbit around the same fixed hull. The lower
 // edge cuts through nearby clumps where the camera clears the floor by 3 m.
 const views=close?
   [['canopy',-165,-48,0],['fronds',118,0,0],['roots',83,0,0]]:
   [['quarter',0,-48,0],['beam',102,0,0],['beam2',0,0,2],['beam4',0,0,4],['stern',261,0,0]]
 for(const [name,dx,dy,t] of views){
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
   if(adaptive){
     log.steps??=[]
     let fullCount
     const images={}
     for(const [mode,cap] of [['start',800],['low',640],['lowest',480],['pause',480],['eco',480],['resume',640],['restore',800]]){
       const shot=await page.evaluate(args=>window.step(...args),[cap,mode])
       const {draws,width,...pose}=shot
       assert.deepEqual(pose,readout)
       assert.equal(width,mode==='pause'?viewport.width:cap)
       const count=draws.reduce((n,d)=>n+d.count,0)
       if(mode==='start'){fullCount=count;assert.ok(count>0&&draws.length===2)}
       const reduced=cap<=640&&mode!=='pause'
       const hidden=mode==='eco'||before&&reduced
       assert.equal(count,hidden?0:fullCount)
       if(reduced&&!hidden)assert.deepEqual(draws,[{count,triangles:210*count}])
       if(!reduced)assert.equal(draws.length,2)
       const file=name+'-'+mode+'.jpg'
       const sha256=hash(await page.screenshot({path:out+'/'+file,quality:92}))
       images[mode]=sha256
       if(mode==='resume')assert.equal(sha256,images.low)
       if(mode==='restore')assert.equal(sha256,images.start)
       log.steps.push({file,...shot,sha256})
     }
   }
   assert.ok(!readout.glError&&readout.depth>0&&readout.bedDepth>15&&readout.bedDepth<25)
 }
 assert.equal(new Set(log.frames.map(f=>f.sha256)).size,views.length)
 if(film){
   const fps=16,seconds=5,frames=[]
   log.film={view:'roots',fps,seconds,quality:94,pullback,frames}
   if(pullback)log.film.root=await page.evaluate(()=>window.spire)
   for(let i=0;i<fps*seconds;i++){
     if(pullback&&i)await page.mouse.wheel(0,1.8)
     // Force a downshift and recovery during the continuous exterior orbit.
     const cap=adaptive?[800,640,480,640,800][Math.floor(i/fps)]:null
     const result=await page.evaluate(({t,cap})=>{
       const sample=cap?window.step(cap,'motion',t):window.renderFrame(t)
       if(document.querySelector('canvas').getContext('webgl2').isContextLost())throw Error('Lost WebGL context')
       return sample
     },{t:i/fps,cap})
     if(adaptive){
       assert.equal(result.width,cap)
       if(cap<=640)assert.equal(result.draws.length,before?0:1)
     }
     assert.equal(result.glError,0)
     assert.ok(result.depth>0&&result.depth<result.bedDepth)
     const file='frame-'+String(i).padStart(3,'0')+'.jpg'
     const sha256=hash(await page.screenshot({path:out+'/'+file,quality:log.film.quality}))
     if(pullback){
       const root=log.film.root
       result.distance=Math.hypot(result.x-root.x,result.y-root.y,result.depth-root.depth)
     }
     frames.push({file,...result,sha256})
     if((i+1)%fps===0)console.log(file,result.t)
   }
   assert.equal(new Set(frames.map(f=>f.sha256)).size,fps*seconds)
   if(pullback)assert.ok(frames[0].distance<20&&frames.at(-1).distance>27)
 }
 if(!before&&!close){
   const prior=JSON.parse(await readFile('docs/evidence/core219/before/report.json','utf8'))
   assert.deepEqual(log.fixture,prior.fixture)
   const poses=r=>r.frames.map(({sha256,...pose})=>pose)
   assert.deepEqual(poses(log),poses(prior))
   await page.evaluate(()=>window.releasePitch())
   log.rise=[]
   await page.mouse.move(400,320)
   await page.mouse.down()
   for(const dy of [37,38,41,44,60]){
     await page.mouse.move(400,320+dy)
     const result=await page.evaluate(()=>window.renderFrame(0))
     assert.equal(result.glError,0)
     const file='rise-'+dy+'.jpg'
     await page.screenshot({path:out+'/'+file,quality:86})
     log.rise.push({file,...result})
     console.log(file,result.depth)
   }
   await page.mouse.up()
   assert.ok(log.rise[0].depth>3&&log.rise.at(-1).depth<0)
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
