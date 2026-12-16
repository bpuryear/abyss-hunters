// BASE=4ce2227 OUT=/tmp/navy-old node tools/atlantic-units.mjs --before
// PAIR=/tmp/navy-old OUT=/tmp/navy-new node tools/atlantic-units.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.env.OUT
assert.ok(out,'Set OUT to a capture directory')
const rangeStudy=process.env.SUB_RANGE==='1'
const sails=rangeStudy||process.env.SAILS==='1'
const studio=process.env.UNITS==='Haldor'
const launch=studio&&process.env.LAUNCH==='1'
const base=process.argv.includes('--before')?execFileSync('git',['rev-parse','--verify',process.env.BASE||(rangeStudy?'fe750ad':sails?'1736868':launch?'5bacca0':'4ce2227')],{encoding:'utf8'}).trim():null
const pair=process.env.PAIR?JSON.parse(await readFile(process.env.PAIR+'/report.json','utf8')):null
const source=sails?'models/atlantic-hulls.js':launch?'models/haldor.js':'historical.js'
const mesh=base?execFileSync('git',['show',base+':'+source]):await readFile(source)
const hash=data=>createHash('sha256').update(data).digest('hex')
assert.ok(!studio||launch||(!base&&!pair),'Studio study has no baseline')
const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {orbitDistance} from './scale.js'
import {surfaceLine} from './hull-water.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'
import {regions,vesselFor,fleets} from './regions.js'
${studio?"import {tender} from './models/atlantic-studio.js'":""}

let n=1234,stats
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1943,regions.findIndex(r=>r.year===1987)),0)
// In the separate studio page the tender borrows the public ship track.
${studio?'fleets[2][1]=tender':''}
const id=window.subject,unit=vesselFor(s.battle.c,id),sub=unit.kind==='sub'
const canvas=document.querySelector('canvas'),rad=Math.PI/180
// One synthetic public track. No simulation or save data is changed outside this page.
const track={id,kind:unit.kind,heading:s.heading,depth:sub?65:0,speed:11,confidence:1,loss:0,hit:-100}
s.contacts=[track]
s.storm=.3
const pivot=new T.Vector3()
// Keep the requested camera offset while following a local point on the moving hull.
let detail,focus
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  if(!detail||!camera.isPerspectiveCamera)return
  const subject=scene.children.find(c=>c.visible&&c.userData.year===1987)
  camera.position.sub(pivot)
  subject.localToWorld(pivot.fromArray(focus))
  camera.position.add(pivot)
  camera.lookAt(pivot)
  camera.updateMatrixWorld()
}
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  if(!camera.isPerspectiveCamera)return
  const eye=camera.position.clone().sub(pivot)
  const {calls,triangles,points,lines}=renderer.info.render
  const hull=scene.children.find(c=>c.visible&&c.userData.year===1987)?.children[0]?.geometry
  stats={eye:eye.toArray(),distance:eye.length(),rotation:camera.quaternion.toArray(),fov:camera.fov,
    calls,triangles,points,lines,...(${rangeStudy}?{submitted:Math.min(hull.drawRange.count,hull.attributes.position.count)/3}:{} )}
}
const render=createOcean(canvas)
window.shoot=({yaw,pitch,t,range,aim,depth})=>{
  if(depth!==undefined)track.depth=depth
  focus=aim||[-11.8,14.6,-9.5]
  detail=!!range
  s.time=Math.floor(t)
  const radius=range||unit.length*1.04
  const offset=500+t*track.speed*.514444
  track.x=s.x+offset*Math.sin(s.heading*rad)
  track.y=s.y+offset*Math.cos(s.heading*rad)
  pivot.set(0,s.depth+surfaceLine-track.depth,-offset)
  // Invert beam framing including the 16:10 lens correction and idle camera sway.
  const y=radius*Math.sin(rad*pitch)-3-.46*Math.cos(t*.36)
  const flat=radius*Math.cos(rad*pitch)
  const motion={
    azimuth:(yaw-90)*rad-.025*Math.sin(t*.24),
    elevation:Math.atan2(y,flat)-.04,
    zoom:Math.hypot(y,flat)/orbitDistance(unit.length,false,false,85)/(1.62*900/1440)
  }
  render.preset('beam',true)
  render.cut()
  stats=null
  render(s,t,false,id,0,t,true,true,0,undefined,t-s.time,motion)
  if(canvas.width!==1440||canvas.height!==900||!stats)throw Error('missing desktop camera')
  const data=canvas.toDataURL(${rangeStudy}?'image/png':'image/jpeg',.96)
  return {data,...stats,...(detail?{target:pivot.toArray()}:{}),name:unit.name,length:unit.length,beam:unit.beam,depth:track.depth,
    speed:track.speed,heading:track.heading,glError:canvas.getContext('webgl2').getError()}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,
  plugins:[{name:'atlantic-source',setup(b){
    // A prior casing may call the bridge builders with an older API.
    if(sails&&base)b.onLoad({filter:/\/models\/(oberon|victor)-bridge\.js$/},({path})=>({
      contents:execFileSync('git',['show',base+':'+path.slice(process.cwd().length+1)])
    }))
    if(sails&&base)b.onLoad({filter:/\/historical\.js$/},()=>({
      contents:execFileSync('git',['show',base+':historical.js'])
    }))
    b.onLoad({filter:sails?/\/models\/atlantic-hulls\.js$/:launch?/\/models\/haldor\.js$/:/\/historical\.js$/},()=>({contents:mesh}))
  }}]})
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const report={viewport,base,browser:browser.version(),[sails?'casings':launch?'haldor':'historical']:hash(mesh),frames:[]},errors=[]
  for(const id of (sails?['C04','P9']:studio?['Haldor']:['C04','C05','P7','P9'])){
    if(process.env.UNITS&&!process.env.UNITS.split(',').includes(id))continue
    const page=await browser.newPage({viewport})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
    await page.evaluate(value=>window.subject=value,studio?'C05':id)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const views=launch?[
      ['port',-90,6],['gallery',-116,10,3,15],['aft',-48,24,3,14],['bow',-167,8,3,13.5]
    ]:[['beam',90,6],['quarter',132,11],['raised',55,26]]
    if(!launch&&(studio||id==='C05'||id==='P7'))views.push(['motion',132,11,6])
    if(sails){
      const target=id==='P9'?[0,9.2,-6.5]:[0,9.4,-13.5]
      const bow=[0,1,id==='P9'?-37:-46]
      views.length=0
      views.push(['beam',90,6,3,114,[0,0,0]],['quarter',132,11],
        ['sail',126,18,3,22,target],['port',-76,9,3,25,target],
        ['crown',-144,41,3,17,target],['bow',112,4,3,23,bow],
        ['aft',58,22,6,40,target])
    }
    if(rangeStudy){
      views.length=0
      for(const [pose,r,yaw,pitch,depth] of [
        ['near',114,90,6,65],['full',420,90,6,0],['switch',430,90,6,0],
        ['quarter',460,135,12,0],['under',435,100,4,65],['port',600,-85,9,0],
        ['hold',420,90,6,0],['restore',385,90,6,0],['return',420,90,6,0]
      ])views.push([pose,yaw,pitch,3,r,[0,0,0],depth])
    }
    if(process.env.FILM){
      views.length=0
      for(let i=0;i<72;i++)views.push([i,55+i,24-i*.24,3+i/24])
    }
    for(const [pose,yaw,pitch,t=3,range,aim,depth] of views){
      const {data,...frame}=await page.evaluate(args=>window.shoot(args),{yaw,pitch,t,range,aim,depth})
      assert.equal(frame.glError,0)
      assert.ok(frame.calls>0)
      const {eye,distance,length}=frame,deg=180/Math.PI
      assert.ok(Math.abs(Math.asin(eye[1]/distance)*deg-pitch)<1e-6)
      assert.ok(Math.abs(Math.atan2(eye[0],eye[2])*deg-yaw)<1e-6)
      assert.ok(Math.abs(distance-(range||length*1.04))<1e-6)
      const file=process.env.FILM?'frame-'+String(report.frames.length).padStart(3,'0')+'.jpg':id+'-'+pose+(rangeStudy?'.png':'.jpg')
      const bytes=Buffer.from(data.split(',')[1],'base64')
      if(pair){
        const previous=pair.frames.find(f=>f.file===file)
        assert.ok(previous,'Missing paired frame '+file)
        assert.deepEqual(pair.viewport,viewport)
        const camera={calls:frame.calls,target:frame.target,yaw,pitch,t,eye,rotation:frame.rotation,distance,fov:frame.fov,heading:frame.heading,
          speed:frame.speed,depth:frame.depth,length,beam:frame.beam}
        for(const [key,value] of Object.entries(camera))assert.deepEqual(value,previous[key],file+' '+key)
      }
      if(rangeStudy){
        const full=['near','full','restore','return'].includes(pose)
        if(pair){
          const original=pair.frames.find(f=>f.file===file)
          assert.equal(original.triangles-frame.triangles,original.submitted-frame.submitted)
          if(full)assert.equal(hash(bytes),original.sha256,file+' near pixels changed')
          else assert.ok(frame.submitted<original.submitted,file+' missing distant draw')
        }
        if(pose==='return')assert.equal(hash(bytes),report.frames.find(f=>f.id===id&&f.pose==='full').sha256)
      }
      await writeFile(out+'/'+file,bytes)
      report.frames.push({file,sha256:hash(bytes),id,pose,yaw,pitch,t,...frame})
      console.log(file,frame.calls)
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  assert.ok(report.frames.length)
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
