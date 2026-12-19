// OUT=/tmp/birdCam BASE=992eec2 node tools/seabirds.mjs --before
// FILM=1 OUT=/tmp/birdCam node tools/seabirds.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {relative} from 'node:path'
import assert from 'node:assert/strict'

const baseline=process.env.BASE||'992eec2'
const before=process.argv.includes('--before')
const out=process.env.OUT
assert.ok(out,'Set OUT to the paired capture directory')
await mkdir(out,{recursive:true})
const label=before?'before':'after'
const viewport={width:1440,height:900}
const hash=b=>createHash('sha256').update(b).digest('hex')
const probe=`
import * as T from 'three'
import {startEncounter} from './planner.js'
import {createOcean} from './ocean.js'
import {regionalBed} from './regional-bed.js'
import {surfaceLine} from './hull-water.js'
const s=startEncounter(1987,false,0,true,'ocean165-2','manual')
const pose={x:0,y:0,heading:0,depth:0,speed:0,storm:.05}
Object.assign(s,pose,{targetDepth:0,targetHeading:0,targetSpeed:0})
window.fixture={pose,bed:regionalBed(s).id}
const canvas=document.createElement('canvas')
document.body.style.margin='0'
canvas.style.cssText='width:100vw;height:100vh;display:block'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
draw.followBoat=true
let view,calls,birds,wall=0
const measured=new WeakSet()
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  if(!camera.isPerspectiveCamera)return
  const {x,y,z}=camera.position
  const direction=camera.getWorldDirection(new T.Vector3())
  view={eye:[x,y-surfaceLine,-z],direction:[direction.x,direction.y,-direction.z],fov:camera.fov}
  for(const flock of scene.children.filter(m=>m.name==='Northern gannets')){
    if(measured.has(flock))continue
    measured.add(flock)
    const render=flock.onBeforeRender
    flock.onBeforeRender=function(...args){
      render.apply(this,args)
      measure(flock,args[2])
    }
  }
}
function measure(flock,camera){
  calls++
  // Projected vertex bounds exclude shader deformation and occlusion.
  const vertices=flock.geometry.attributes.position
  for(let i=0;i<flock.count;i++){
    const m=new T.Matrix4(),p=new T.Vector3(),box=new T.Box3()
    flock.getMatrixAt(i,m)
    m.premultiply(flock.matrixWorld)
    const [east,up,z]=p.setFromMatrixPosition(m).toArray()
    const range=Math.round(p.distanceTo(camera.position))
    for(let j=0;j<vertices.count;j++)box.expandByPoint(p.fromBufferAttribute(vertices,j).applyMatrix4(m).project(camera))
    const {min,max}=box
    if(max.z>=1||min.z<=-1||max.x<-1||min.x>1||max.y<-1||min.y>1)continue
    const px=[(1+min.x)*innerWidth/2,(1-max.y)*innerHeight/2,(max.x-min.x)*innerWidth/2,(max.y-min.y)*innerHeight/2]
    birds.push({range,east,north:-z,height:up-surfaceLine,px:px.map(Math.round)})
  }
}
window.frame=t=>{
  s.time=Math.floor(t)
  calls=0
  view=null
  birds=[]
  draw(s,t,false,null,0,wall,true,false,0,undefined,t-s.time)
  wall+=10
  return {view,calls,birds,glError:canvas.getContext('webgl2').getError()}
}
`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true,
 plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/\.js(?:on)?$/},({path})=>{
   if(!path.includes('/node_modules/'))return {loader:path.endsWith('.json')?'json':'js',contents:execFileSync('git',['show',baseline+':'+relative(process.cwd(),path)],{maxBuffer:32*1024*1024})}
 })}}]:[]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disk-cache-size=1048576']})
const log={viewport,browser:browser.version(),source:before?baseline:'working tree',bundle:hash(bundle.contents),frames:[],errors:[]}
try{
 const page=await browser.newPage({viewport})
 page.on('pageerror',e=>log.errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 await page.addScriptTag({content:bundle.text})
 log.fixture=await page.evaluate(()=>window.fixture)
 assert.equal(log.fixture.bed,'gebco26-2-0')
 for(const [name,dx,dy,t] of [['default',0,0,7],['low',102,-13,7.8],['flight',0,0,8],['raised',-30,30,8],['pass',-8,-12,10.43]]){
   if(dx||dy){
     await page.mouse.move(400,320)
     await page.mouse.down()
     await page.mouse.move(400+dx,320+dy)
     await page.mouse.up()
   }
   const sample=await page.evaluate(t=>window.frame(t),t)
   console.log(name,JSON.stringify(sample))
   assert.ok(sample.view.eye[1]>0&&!sample.glError&&sample.calls<=2)
   const sha256=hash(await page.screenshot({path:out+'/'+label+'-'+name+'.jpg',quality:94}))
   log.frames.push({name,t,...sample,sha256})
 }
 if(!before){
   const prior=JSON.parse(await readFile(out+'/before.json','utf8'))
   const views=r=>r.frames.map(({name,t,view})=>({name,t,view}))
   assert.deepEqual(log.fixture,prior.fixture)
   assert.deepEqual(views(log),views(prior))
   assert.equal(prior.passed,true)
   for(const [i,f] of log.frames.entries()){
     assert.ok(f.birds.length,'No projected birds in '+f.name)
     assert.notEqual(f.sha256,prior.frames[i].sha256,'Unchanged image in '+f.name)
   }
   assert.ok(log.frames.some(f=>f.birds.some(b=>b.range<10)),'Missing close pass')
   if(process.env.FILM==='1'){
     const fps=24,frames=[]
     log.flight={fps,frames}
     for(let i=0;i<4*fps;i++){
       const t=7.25+i/fps
       const sample=await page.evaluate(t=>window.frame(t),t)
       assert.ok(!sample.glError&&sample.calls<=2)
       const file='wing-'+String(i).padStart(3,'0')+'.jpg'
       const sha256=hash(await page.screenshot({path:out+'/'+file,quality:93}))
       frames.push({file,t,...sample,sha256})
     }
     assert.equal(new Set(frames.map(f=>f.sha256)).size,frames.length)
   }
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/'+label+'.json',JSON.stringify(log,null,2)+'\n')
}
