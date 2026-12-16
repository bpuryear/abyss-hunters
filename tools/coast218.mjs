import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const require=createRequire(process.cwd()+'/package.json')
const {build}=require('esbuild')
const {chromium}=require('playwright-core')
const hash=data=>createHash('sha256').update(data).digest('hex')
const out='docs/evidence/core218/shore'
const baseline='b11c37d5bc9540af203471a48feb1a82c3150a13'
await mkdir(out,{recursive:true})
const probe=`
import * as T from 'three'
import {startEncounter} from './planner.js'
import {createOcean} from './ocean.js'
import {regionalBed} from './regional-bed.js'
import {coastRange} from './horizon.js'
import {floorMesh} from './floor-mesh.js'
import {sampleHull} from './footprint.js'
import {keel} from './seabed.js'
import {submergedOrbit,followPitch} from './scale.js'
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
renderer.setSize(640,360)
document.body.appendChild(renderer.domElement)
const camera=new T.PerspectiveCamera(46,16/9,.25,90000)
const depth=9,water=depth+2.3,lift=3+.46
const radius=submergedOrbit(105*Math.exp(.210),water)
const pitch=followPitch(.105-32*.006,radius,water-lift)
const eye=camera.position.setFromSphericalCoords(radius,Math.PI/2-pitch,2.18-363*.006)
eye.y+=lift
const s={battle:{relief164:2,index:0},hazards:[],depth,heading:0,x:-11125-eye.x,y:-27875+eye.z}
const bed=regionalBed(s),hullFloor=sampleHull(bed,s.x,s.y,0).floor
if(!(hullFloor>=depth+keel))throw new Error('Invalid fixture')
const floorScene=new T.Scene()
// Apply the real camera clamp. Draw only the coarse shoreline.
floorMesh(floorScene,{},'')(s,eye,0,water,bed)
const scene=new T.Scene(),coast=coastRange(2,0,bed)
coast.position.set(-s.x,water,s.y)
scene.add(coast,new T.AmbientLight(0xffffff,5))
camera.lookAt(0,3,-6)
const initial=eye.clone()
const ground=floorScene.children[0]
ground.updateMatrixWorld()
const ray=new T.Raycaster(new T.Vector3(eye.x,1000,eye.z),new T.Vector3(0,-1,0))
const floorGap=eye.y-ray.intersectObject(ground)[0].point.y
if(floorGap<2.99||water-eye.y>10)throw new Error('Invalid camera')
window.fixture={state:s,water,hullFloor,floorGap,viewport:[640,360],nearClip:camera.near,farClip:camera.far}
window.exterior=()=>{
  const patrol=startEncounter(1987,false,0,true,'ocean165-2','manual')
  if(regionalBed(patrol).id!==bed.id)throw Error('Wrong chart')
  Object.assign(patrol,{depth,heading:0,targetDepth:depth,targetHeading:0,x:s.x,y:s.y})
  document.body.style.margin='0'
  const canvas=document.createElement('canvas')
  canvas.style.cssText='width:1280px;height:720px;display:block'
  document.body.replaceChildren(canvas)
  const draw=createOcean(canvas)
  draw.followBoat=true
  draw(patrol,0,false,null,0,0,true)
  window.settle=()=>draw(patrol,0,false,null,0,10,true)
}
window.capture=mode=>{
  if(mode==='surface'){
    eye.set(initial.x,water+22,initial.z-1200)
    camera.lookAt(initial.x,water+36,initial.z+600)
  }
  camera.far=mode==='near'?95:90000
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const visible=coast.children[0].userData.inView(camera)
  renderer.render(scene,camera)
  const gl=renderer.getContext(),pixels=new Uint8Array(640*360*4)
  gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  let count=0,center=0
  for(let i=0;i<640*360;i++)if(pixels[4*i]+pixels[4*i+1]+pixels[4*i+2]>0){
    count++
    if(i%640>=312&&i%640<328&&i>=172*640&&i<188*640)center++
  }
  return {image:renderer.domElement.toDataURL(),camera:eye.toArray(),floorVisible:floorScene.children[0].visible,visible,center,count,glError:gl.getError()}
}
`
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={browser:browser.version(),baseline,errors:[]}
async function run(label,horizon){
 const {outputFiles}=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true,
 plugins:[{name:'shore',setup(b){b.onLoad({filter:/\/horizon\.js$/},()=>({contents:horizon,resolveDir:process.cwd()}))}}]})
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.on('pageerror',e=>log.errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 await page.addScriptTag({content:outputFiles[0].text})
 const result=log[label]={source:hash(horizon),fixture:await page.evaluate(()=>window.fixture)}
 for(const mode of ['near','full','surface']){
   const {image,...measure}=await page.evaluate(mode=>window.capture(mode),mode)
   const data=Buffer.from(image.split(',')[1],'base64')
   await writeFile(out+'/'+label+'-'+mode+'.png',data)
   console.log(label,mode,measure)
   result[mode]={...measure,sha256:hash(data)}
   assert.ok(measure.visible&&measure.floorVisible&&!measure.glError)
 }
 await page.evaluate(()=>window.exterior())
 await page.mouse.move(400,320)
 await page.mouse.down()
 await page.mouse.move(763,288)
 await page.mouse.up()
 await page.mouse.wheel(0,210)
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{window.settle();resolve()}))))
 result.exterior=hash(await page.screenshot({path:out+'/'+label+'-exterior.jpg',quality:90}))
 await page.close()
 return result
}
try{
 const old=execFileSync('git',['show',baseline+':horizon.js'],{encoding:'utf8'})
 const before=await run('before',old)
 assert.equal(before.near.center,256)
 assert.equal(before.full.center,256)
 assert.ok(before.surface.count>5000)
 if(!process.argv.includes('--before')){
   const after=await run('after',await readFile('horizon.js','utf8'))
   assert.notEqual(before.source,after.source)
   assert.deepEqual(before.fixture,after.fixture)
   assert.equal(after.near.center,0)
   assert.equal(after.near.count,0)
   assert.equal(after.full.center,0)
   assert.ok(after.full.count>0)
   assert.notEqual(after.exterior,before.exterior)
   assert.equal(after.surface.sha256,before.surface.sha256)
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
 log.comparison=!!log.after
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
