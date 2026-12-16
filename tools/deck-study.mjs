// BASE=ed406f1 OUT=/tmp/deck-old node tools/deck-study.mjs --before
// PAIR=/tmp/deck-old OUT=/tmp/deck-new node tools/deck-study.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.env.OUT
assert.ok(out,'Set OUT to a capture directory')
const escort=process.env.ESCORT==='1'
const base=process.argv.includes('--before')?execFileSync('git',['rev-parse','--verify',process.env.BASE||(escort?'ae0f388':process.env.SWEEP?'c77f78a':'ed406f1')],{encoding:'utf8'}).trim():null
const pair=process.env.PAIR?JSON.parse(await readFile(process.env.PAIR+'/report.json','utf8')):null
const mesh=base?execFileSync('git',['show',base+':historical.js']):await readFile('historical.js')
const hash=data=>createHash('sha256').update(data).digest('hex')
const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {orbitDistance} from './scale.js'
import {surfaceLine} from './hull-water.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'
import {regions,vesselFor} from './regions.js'

let n=1234,stats
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1943,regions.findIndex(r=>r.year===1987)),0)
const id=window.subject,unit=vesselFor(s.battle.c,id),sub=unit.kind==='sub'
const canvas=document.querySelector('canvas'),rad=Math.PI/180
// One synthetic public track. No simulation or save data is changed outside this page.
const track={id,kind:unit.kind,heading:s.heading,depth:sub?65:0,speed:11,confidence:1,loss:0,hit:-100}
s.contacts=[track]
s.storm=.3
const pivot=new T.Vector3()
let focus
// Move the inspection camera to an actual local point on the rolled deck.
// Only the detail views use this translation.
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  if(!focus||!camera.isPerspectiveCamera)return
  const model=scene.children.find(c=>c.visible&&c.userData.flyPennant)
  const target=model.localToWorld(new T.Vector3(...focus))
  camera.position.add(target.clone().sub(pivot))
  pivot.copy(target)
  camera.lookAt(target)
  camera.updateMatrixWorld()
}
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  if(!camera.isPerspectiveCamera)return
  const eye=camera.position.clone().sub(pivot)
  const {calls,triangles,points,lines}=renderer.info.render
  const ship=scene.children.find(c=>c.visible&&c.userData.flyPennant)
  const geo=ship?.children[0].geometry
  const hullTriangles=geo?Math.min(geo.drawRange.count,geo.attributes.position.count)/3:null
  stats={hullTriangles,eye:eye.toArray(),distance:eye.length(),rotation:camera.quaternion.toArray(),fov:camera.fov,
    calls,triangles,points,lines}
}
const render=createOcean(canvas)
window.shoot=({yaw,pitch,t,range,detail})=>{
  focus=detail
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
  const data=canvas.toDataURL(window.lossless?'image/png':'image/jpeg',.96)
  return {data,...stats,name:unit.name,length:unit.length,beam:unit.beam,depth:track.depth,
    speed:track.speed,heading:track.heading,glError:canvas.getContext('webgl2').getError()}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,
  plugins:[{name:'atlantic-source',setup(b){
    b.onLoad({filter:/\/historical\.js$/},()=>({contents:mesh}))
    // A newer baseline may import the same modules by name as the candidate.
    if(base)b.onLoad({filter:/\/models\/(norwegian-surface|escort-deck|flight-deck|deck-rescue|deck-tug)\.js$/},({path})=>
      ({contents:execFileSync('git',['show',base+':'+path.slice(process.cwd().length+1)])}))
  }}]})
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const report={viewport,base,browser:browser.version(),historical:hash(mesh),frames:[]},errors=[]
  for(const id of ['P5','C06']){
    if(escort&&id!=='C06')continue
    if((process.env.DETAIL||process.env.SWEEP)&&id!=='P5')continue
    if(process.env.UNITS&&!process.env.UNITS.split(',').includes(id))continue
    const page=await browser.newPage({viewport})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
    await page.evaluate(value=>window.subject=value,id)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const views=[['beam',90,6],['quarter',132,11],['raised',55,26],['port',-82,14]]
    views.push(['motion',132,11,6])
    if(escort){
      views.length=0
      views.push(['beam',90,6],['port',-82,14],['observer',132,11,3,255],
        ['glazing',134,5,3,18,[0,13.25,-18.1]],['bridge',-95,12,3,17,[0,12.1,-18.4]],
        ['starboard',111,7,3,21,[5,3.2,-40]],['bow',-121,10,3,22,[-5,3.2,-40]],
        ['raised',55,26],['close',90,6,3,920],['distant',90,6,3,925],['return',90,6,3,920])
    }
    if(process.env.DETAIL){
      views.length=0
      views.push(['apron',94,21,3,22,[8.7,16.1,40]],
        ['rescue',128,16,3,15,[8.7,16.8,45]],
        ['portside',-112,11,3,15,[8.7,16.8,45]],['tractor',120,23,3,7,[8.7,15.3,32.9]],
        ['bumper-front',155,15,3,2.8,[8.7,15.09,30.3]],
        ['bumper-rear',-38,16,3,2.8,[8.7,15.09,33.53]],
        ['stowed',52,35,4,17,[8.7,16.8,44]],['gallery',54,12,3,17,[9.8,21.5,15]])
    }
    if(process.env.RANGE){
      views.length=0
      views.push(['close',90,6,3,850],['distant',90,6,3,1000],['return',90,6,3,850])
    }
    if(process.env.SWEEP){
      await page.evaluate(()=>window.lossless=true)
      views.length=0
      views.push(['deck',128,16,3,15,[8.7,16.8,45]],['observer',132,11,3,255],
        ['close',90,6,3,920],['distant',90,6,3,925],['return',90,6,3,920],
        ['quarter',132,12,3,930],['raised',55,38,3,1000],['port',-90,4,3,1250])
    }
    if(process.env.FILM){
      views.length=0
      for(let i=0;i<72;i++){
        if(process.env.DETAIL)views.push([i,58+i*.9,32-i*.25,3+i/24,23,[8.7,16.3,40.5]])
        else views.push([i,55+i,24-i*.24,3+i/24])
      }
    }
    for(const [pose,yaw,pitch,t=3,range,detail] of views){
      const {data,...frame}=await page.evaluate(args=>window.shoot(args),{yaw,pitch,t,range,detail})
      assert.equal(frame.glError,0)
      assert.ok(frame.calls>0)
      const {eye,distance,length}=frame,deg=180/Math.PI
      assert.ok(Math.abs(Math.asin(eye[1]/distance)*deg-pitch)<1e-6)
      assert.ok(Math.abs(Math.atan2(eye[0],eye[2])*deg-yaw)<1e-6)
      assert.ok(Math.abs(distance-(range||length*1.04))<1e-6)
      const file=process.env.FILM?'frame-'+String(report.frames.length).padStart(3,'0')+'.jpg':id+'-'+pose+(process.env.SWEEP?'.png':'.jpg')
      const bytes=Buffer.from(data.split(',')[1],'base64')
      if(pair){
        const previous=pair.frames.find(f=>f.file===file)
        assert.ok(previous,'Missing paired frame '+file)
        assert.deepEqual(pair.viewport,viewport)
        if(escort){
          assert.equal(frame.calls,previous.calls)
          assert.deepEqual(detail,previous.detail)
        }
        if(process.env.SWEEP){
          assert.equal(frame.calls,previous.calls)
          if(range<=920){
            assert.equal(frame.hullTriangles,previous.hullTriangles)
            assert.equal(hash(bytes),previous.sha256,file+' changed at full detail')
          }else assert.ok(frame.hullTriangles<previous.hullTriangles)
        }
        const camera={yaw,pitch,t,eye,rotation:frame.rotation,distance,fov:frame.fov,heading:frame.heading,
          speed:frame.speed,depth:frame.depth,length,beam:frame.beam}
        for(const [key,value] of Object.entries(camera))assert.deepEqual(value,previous[key],file+' '+key)
      }
      if(pose==='return'){
        const close=report.frames.at(-2),far=report.frames.at(-1)
        assert.equal(frame.triangles,close.triangles)
        if(escort||process.env.SWEEP)assert.equal(hash(bytes),close.sha256,'Full detail did not return')
        if(!base)assert.ok(far.triangles<close.triangles)
      }
      await writeFile(out+'/'+file,bytes)
      report.frames.push({file,sha256:hash(bytes),id,pose,yaw,pitch,t,detail,...frame})
      console.log(file,frame.calls)
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  assert.ok(report.frames.length)
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
