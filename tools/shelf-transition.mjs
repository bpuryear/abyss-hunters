// OUT=/tmp/shelft-prev BASE=c40233b node tools/shelf-transition.mjs --before
// OUT=/tmp/shelft-current node tools/shelf-transition.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {relative} from 'node:path'
import assert from 'node:assert/strict'
const before=process.argv.includes('--before')
const baseline=before&&execFileSync('git',['rev-parse','--verify',(process.env.BASE||'c40233b')+'^{commit}'],{encoding:'utf8'}).trim()
const out=process.env.OUT||'results/shelf-transition/'+(before?'before':'current')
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
// Read actual renderer deltas so reduced draw ranges and culled groups count correctly.
let stats,rocks,prior,wall=0
T.InstancedMesh.prototype.onBeforeRender=function(renderer){
  if(this.geometry.attributes.island){
    const {calls,triangles}=renderer.info.render
    prior={calls,triangles}
  }
}
T.InstancedMesh.prototype.onAfterRender=function(renderer){
  if(!this.geometry.attributes.island)return
  rocks.calls+=renderer.info.render.calls-prior.calls
  rocks.triangles+=renderer.info.render.triangles-prior.triangles
}
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  const {calls,triangles}=renderer.info.render
  const eye=camera.position,x=s.x+eye.x,y=s.y-eye.z
  stats={calls,triangles,camera:{x,y,depth:s.depth+2.3-eye.y,bedDepth:-bed.elevation(x,y),orientation:camera.quaternion.toArray(),fov:camera.fov}}
}
s.time=0
window.renderFrame=mode=>{
  stats=null
  rocks={calls:0,triangles:0}
  const eco=mode==='economy'
  draw.motionWidth=eco?Infinity:mode
  draw(s,0,eco,null,0,wall,false)
  wall+=10
  const gl=canvas.getContext('webgl2')
  if(!stats||gl.isContextLost())throw Error('Missing patrol draw')
  return {...stats,rocks,buffer:[canvas.width,canvas.height],glError:gl.getError()}
}
window.renderFrame(800)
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
 log.metric='Mean absolute RGB difference (0–255) vs 800, bottom 225 px averaged in 9×9 blocks before JPEG encoding'
 // Same cumulative mouse orbits as CLOSE=1 in kelp219.mjs.
 for(const [name,dx,dy] of [['canopy',-165,-48],['fronds',118,0],['roots',83,0]]){
   await page.mouse.move(400,320)
   await page.mouse.down()
   await page.mouse.move(400+dx,320+dy)
   await page.mouse.up()
   let reference
   for(const mode of [800,640,480,'economy']){
     const frame=await page.evaluate(mode=>window.renderFrame(mode),mode)
     const width=mode==='economy'?480:mode
     assert.deepEqual(frame.buffer,[width,width*viewport.height/viewport.width])
     assert.ok(frame.calls>0&&frame.triangles>0)
     assert.equal(frame.glError,0)
     if(mode===800)reference=frame.camera
     assert.deepEqual(frame.camera,reference)
     assert.ok(Math.abs(frame.camera.bedDepth-frame.camera.depth-3)<.001)
     const png=await page.screenshot()
     const {jpeg,mae}=await page.evaluate(async ({data,mode})=>{
       const image=new Image()
       image.src='data:image/png;base64,'+data
       await image.decode()
       const {width:w,height:h}=image
       const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h})
       const ctx=canvas.getContext('2d')
       ctx.drawImage(image,0,0)
       const pixels=ctx.getImageData(0,h*3/4,w,h/4).data
       const rgb=new Float64Array(w*h/4/81*3)
       for(let y=0;y<h/4;y++)for(let x=0;x<w;x++){
         const block=(Math.floor(y/9)*w/9+Math.floor(x/9))*3
         for(let c=0;c<3;c++)rgb[block+c]+=pixels[(y*w+x)*4+c]
       }
       if(mode===800)window.referenceRGB=rgb
       const mae=rgb.reduce((sum,v,i)=>sum+Math.abs(v-window.referenceRGB[i]),0)/(81*rgb.length)
       return {mae,jpeg:canvas.toDataURL('image/jpeg',.9).split(',')[1]}
     },{data:png.toString('base64'),mode})
     const file=name+'-'+mode+'.jpg',bytes=Buffer.from(jpeg,'base64')
     await writeFile(out+'/'+file,bytes)
     log.frames.push({name,mode,...frame,mae,file,sha256:hash(bytes)})
     console.log(file,mae,frame.rocks)
   }
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
