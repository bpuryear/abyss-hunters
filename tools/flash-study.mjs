// OUT=/tmp/flash-a BASE=cbebd36 node tools/flash-study.mjs
// OUT=/tmp/flash-b PAIR=/tmp/flash-a node tools/flash-study.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const {OUT,BASE,PAIR}=process.env
assert.ok(OUT,'Set OUT to the capture directory')
await mkdir(OUT,{recursive:true})
const path='models/deck-flash.js'
const source=BASE?execFileSync('git',['show',BASE+':'+path]):await readFile(path)
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={source:hash(source),frames:[]}
const previous=PAIR&&JSON.parse(await readFile(PAIR+'/report.json'))
const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
let seed=42,stats
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const s=startEncounter(5,false,0,true,'fleetClash')
const canvas=document.querySelector('canvas')
const render=createOcean(canvas)
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  if(!camera.isPerspectiveCamera)return
  const fx=scene.children.find(c=>c.visible&&c.isInstancedMesh&&c.material.uniforms?.field)
  const {calls,triangles}=renderer.info.render
  stats={eye:camera.position.toArray(),rotation:camera.quaternion.toArray(),fov:camera.fov,
    width:canvas.width,height:canvas.height,calls,triangles,instances:fx?.count??0}
}
window.frame=({t,azimuth=0,elevation=0,zoom=1})=>{
  while(s.time<Math.floor(t)&&!s.result)step(s)
  if(s.time!==Math.floor(t))throw Error('unexpected end of trial')
  render.cut()
  render(s,t,false,'Iowa',0,t,true,true,0,undefined,t-s.time,{azimuth,elevation,zoom})
  const image=canvas.toDataURL('image/jpeg',.97)
  return {image,...stats,error:canvas.getContext('webgl2').getError()}
}`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,write:false,
  plugins:[{name:'flash',setup(b){b.onLoad({filter:/\/models\/deck-flash\.js$/},()=>({contents:source}))}}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const film=process.env.FILM==='1'
  const viewport=film?{width:960,height:540}:{width:1440,height:900}
  const page=await browser.newPage({viewport,offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.setContent('<style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  // Two cuts in the same running drill, sampled at half speed for review.
  const views=film?Array.from({length:96},(_,i)=>{
    const second=i>=48,u=(i%48)/48
    return {id:String(i).padStart(3,'0'),t:(second?46.61:11.61)+u*1.2,
      azimuth:second?Math.PI+.28-.23*u:-.37+.24*u,
      elevation:second?.09:.037,zoom:second?.81:1.36}
  }):[
    {id:'rest',t:11.9},{id:'first',t:12.128},{id:'close',t:12.22,azimuth:.38,elevation:.11,zoom:.57},
    {id:'cloud',t:13.128},{id:'second',t:47.128},{id:'reverse',t:47.17,azimuth:Math.PI,elevation:.07},
    {id:'drift',t:47.66,azimuth:-.39,elevation:.15,zoom:.72},{id:'clear',t:50.1}
  ]
  if(previous)assert.equal(previous.frames.length,views.length)
  for(const view of views){
    const {image,instances,triangles,...camera}=await page.evaluate(v=>window.frame(v),view)
    assert.equal(camera.error,0)
    if(!film)assert.equal(instances>0,view.id!=='rest'&&view.id!=='clear')
    assert.equal(camera.width,viewport.width)
    assert.equal(camera.height,viewport.height)
    const data=Buffer.from(image.split(',')[1],'base64')
    const frame={view,camera,instances,triangles,sha256:hash(data)}
    if(previous){
      const a=previous.frames[report.frames.length]
      assert.deepEqual(a.view,view)
      assert.deepEqual(a.camera,camera)
      assert.equal(a.instances,instances)
      if(!a.instances)assert.equal(frame.sha256,a.sha256)
    }
    await writeFile(OUT+'/'+view.id+'.jpg',data)
    console.log(view.id,camera.calls,instances,triangles)
    report.frames.push(frame)
    assert.deepEqual(errors,[])
  }
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
