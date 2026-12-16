// OUT=results/holdfast/before node tools/holdfast-views.mjs --before
// OUT=results/holdfast/after node tools/holdfast-views.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {relative} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const before=process.argv.includes('--before'),base=process.env.BASE||'883e3d4016de8b725b1bf74d971f88428c31f4d4'
const out=process.env.OUT||'results/holdfast/'+(before?'before':'after')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const pinned=path=>execFileSync('git',['show',base+':'+path],{encoding:'utf8',maxBuffer:32*1024*1024})
const ocean=before?pinned('ocean.js'):await readFile('ocean.js','utf8')
function section(a,b){
  const i=ocean.indexOf(a),j=ocean.indexOf(b,i)
  assert.ok(i>=0&&j>i)
  return ocean.slice(i,j)
}
const contents=`
import * as T from 'three'
import {skyShader} from './atmosphere.js'
import {regionalBed} from './regional-bed.js'
import {floorMesh} from './floor-mesh.js'
import {kelpSites} from './kelp.js'
import {kelpBed} from './models/kelp-bed.js'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(').replace('const breaker=bowFoam(scene,uniforms)','')}
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(innerWidth,innerHeight)
const gl=renderer.getContext(),scene=new T.Scene()
const camera=new T.PerspectiveCamera(34,innerWidth/innerHeight,.25,90000)
const start={x:-11125,y:-27700,depth:9,hazards:[],battle:{relief164:2,index:0}}
const bed=regionalBed(start)
const floor=floorMesh(scene,uniforms,common),update=kelpBed(uniforms,common)
const sites=kelpSites(bed,start.x,start.y)
uniforms.lightAxis.value.set(-.8,.6)
uniforms.regionalSea.value=true
uniforms.viewportH.value=innerHeight
uniforms.t.value=1.25
window.shot=({x,z,dx,dz,h,form,gap})=>{
  const site=sites.find(p=>Math.hypot(p.x-x,p.z-z)<.01)
  if(!site||Math.floor(site.form*3)!==form)throw Error('Changed subject')
  // Diagnostic only. Put the root at y = -5 in hull space and leave the
  // hull out of the draw so the camera can see the compressed blades.
  const s={...start}
  if(gap!==undefined){
    s.x=site.x-gap
    s.y=-site.z
    s.depth=-site.y+.068*site.scale-5-2.3
  }
  const water=s.depth+2.3
  uniforms.water.value=water
  uniforms.shaftOrigin.value.set(.6*s.x-.8*s.y,-.83*(.8*s.x+.6*s.y))
  const root=new T.Vector3(site.x-s.x,water+site.y,site.z+s.y)
  const eyeFloor=bed.elevation(site.x+dx,-site.z-dz)
  camera.position.set(root.x+dx,water+eyeFloor+3.05,root.z+dz)
  const patch=floor(s,camera.position,0,water,bed)
  if(!patch)throw Error('Missing floor')
  camera.lookAt(root.clone().add(new T.Vector3(0,h,0)))
  const depth=water-camera.position.y,clearance=-eyeFloor-depth
  const sink=.23+.77*Math.exp(-depth*.006)
  const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
  uniforms.sink.value=sink
  uniforms.waterTint.value.set(1-.41*twilight,1-.07*twilight,1+.13*twilight,1.26-1.16*twilight).multiplyScalar(sink)
  update(patch,bed,camera,uniforms.t.value,false)
  renderer.render(scene,camera)
  const [near,far]=patch.children,m=new T.Matrix4()
  let hits=0
  for(let i=0;i<near.count;i++){
    near.getMatrixAt(i,m)
    m.premultiply(near.matrixWorld)
    if(Math.hypot(m.elements[12]-root.x,m.elements[14]-root.z)<.001){
      if(gap!==undefined&&Math.hypot(m.elements[12]-gap,m.elements[13]+5,m.elements[14])>.001)throw Error('Incorrect hull offset')
      hits++
    }
  }
  const calls=renderer.info.render.calls
  if(hits!==1||calls!==2+Number(far.visible)||gl.isContextLost()||gl.getError())throw Error('Invalid planting draw')
  const ndc=root.clone().project(camera)
  const range=camera.position.distanceTo(root)
  return {bed:bed.id,site,depth,clearance,eye:camera.position.toArray(),range,rootNdc:ndc.toArray(),
    near:near.count,far:far.count,calls,triangles:renderer.info.render.triangles,
    jpg:renderer.domElement.toDataURL('image/jpeg',.95)}
}`
const {outputFiles:[bundle]}=await build({
  stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',
  plugins:before?[{name:'baseline',setup(b){
    b.onLoad({filter:/\.js(on)?$/},({path})=>{
      if(!path.includes('/node_modules/'))return {loader:path.endsWith('.json')?'json':'js',contents:pinned(relative(process.cwd(),path))}
    })
  }}]:[]
})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const viewport={width:1440,height:900}
  const page=await browser.newPage({viewport,offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.text})
  const frames=[]
  // Norwegian shelf coordinates, then horizontal offsets and aim above the root.
  for(const [name,form,x,z,dx,dz,h,gap] of [
    ['fan',0,-11048.59,27773.64,-1.4,-3.5,.54],
    ['spire',1,-11036.20,27660.93,-3.4,1.5,.8],
    ['original',2,-11060.60,27689.73,-1.9,2.5,.6],
    ['shelf',1,-11036.20,27660.93,-2,6.5,.53],
    ['bank',0,-11059.64,27687.17,7.1,1,.52],
    ...[3,1.5,0].map(gap=>['gap-'+gap,1,-11036.20,27660.93,-3.4,1.5,.45,gap])
  ]){
    const pose={form,x,z,dx,dz,h,gap}
    const {jpg,...data}=await page.evaluate(p=>window.shot(p),pose)
    assert.ok(data.depth>0&&Math.abs(data.clearance-3.05)<.001)
    assert.ok(data.rootNdc.every(v=>Math.abs(v)<1)&&Math.abs(data.rootNdc[1])<.7)
    assert.ok(name==='shelf'||name==='bank'?data.range>=6&&data.range<=10:data.range>=3&&data.range<=5)
    const file=name+'.jpg',bytes=Buffer.from(jpg.split(',')[1],'base64')
    await writeFile(out+'/'+file,bytes)
    frames.push({file,pose,...data,sha256:sha(bytes)})
    console.log(file,data.range,data.near)
  }
  assert.deepEqual(errors,[])
  const report={source:before?base:'working tree',browser:browser.version(),bundle:sha(bundle.contents),
    viewport,fov:34,seconds:1.25,method:'Fixed shelf detail views. Production kelp and sediment only.',frames,passed:true}
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
