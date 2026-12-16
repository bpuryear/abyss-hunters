// OUT=results/bridge-before node tools/bridge-orbit.mjs --before
// OUT=results/bridge-after node tools/bridge-orbit.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const before=process.argv.includes('--before'),baseline='df12886b56d7b76dce41a78a20e296a55acfd8bd'
const arc=process.argv.includes('--arc')
const out=process.env.OUT||'results/bridge-'+(before?'before':'after')+(arc?'-arc':'')
const mesh=before?execFileSync('git',['show',baseline+':historical.js']):await readFile('historical.js')
const hash=data=>createHash('sha256').update(data).digest('hex')
const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {orbitDistance} from './scale.js'
import {newTheatre} from './breakwater.js'
import {sortie,step} from './sim.js'
import {regions,vesselFor} from './regions.js'

let n=1234,eye
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1943,regions.findIndex(r=>r.year===window.year)),0)
const unit=vesselFor(s.battle.c,'Sable')
const expected=window.year===1943?'T class':'Gato class'
if(regions[s.battle.c.region].year!==window.year||unit.name!==expected)throw Error('Expected '+expected)
const canvas=document.querySelector('canvas')
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  if(camera.isPerspectiveCamera)eye=camera.position.clone()
}
const render=createOcean(canvas),start=s.heading,rad=Math.PI/180
s.targetHeading=(start+45)%360
window.shoot=({yaw,pitch,seconds,radius})=>{
  for(let i=s.time;i<seconds;i++)step(s)
  const t=s.time+3
  // Invert the submerged beam preset's length scaling and camera sway.
  // The distance below is measured from the hull coordinate origin.
  const y=radius*Math.sin(rad*pitch)-3-.46*Math.cos(t*.36)
  const flat=radius*Math.cos(rad*pitch)
  const motion={
    azimuth:(yaw+s.heading-start-90)*rad-.025*Math.sin(t*.24),
    elevation:Math.atan2(y,flat)-.04,
    zoom:Math.hypot(y,flat)/orbitDistance(unit.length,false,false,85)
  }
  render.preset('beam',true)
  eye=null
  // Both theatres use identical weather for the visual comparison.
  render({...s,storm:.3},t,false,null,0,t,true,true,0,undefined,0,motion)
  if(canvas.width!==1600||canvas.height!==900||!eye)throw Error('missing desktop camera')
  const data=canvas.toDataURL('image/jpeg',.96)
  return {data,eye:eye.toArray(),distance:eye.length(),heading:s.heading,depth:s.depth,seconds:s.time,
    glError:canvas.getContext('webgl2').getError()}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,
  plugins:[{name:'bridge-source',setup(b){b.onLoad({filter:/\/historical\.js$/},()=>({contents:mesh}))}}]})
const viewport={width:1600,height:900},radius=80
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const report={viewport,radius:arc?undefined:radius,browser:browser.version(),historical:hash(mesh),frames:[]},errors=[]
  for(const year of arc?[1943]:[1943,1944]){
    const page=await browser.newPage({viewport})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
    await page.evaluate(y=>window.year=y,year)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    // Optional photo-mode arc over one frozen instant, at 24 samples/s.
    const views=arc?Array.from({length:120},(_,i)=>{
      const u=.5-.5*Math.cos(i*Math.PI/119)
      return ['arc-'+String(i).padStart(3,'0'),62+76*u,-11+30*u,0,80-31*Math.sin(u*Math.PI)]
    }):[['beam',90,5,0],['quarter',135,11,0],['low',112,-12,0],
      ['turn-1',90,5,7],['turn-2',90,5,14],['turn-3',90,5,21]]
    for(const [pose,yaw,pitch,seconds,distanceToEye=radius] of views){
      const {data,eye,distance,heading,depth,seconds:elapsed,glError}=await page.evaluate(
        args=>window.shoot(args),{yaw,pitch,seconds,radius:distanceToEye})
      assert.equal(glError,0)
      assert.equal(elapsed,seconds)
      assert.equal(depth,38)
      assert.equal(heading,36+seconds*2)
      const deg=180/Math.PI
      assert.ok(Math.abs(Math.asin(eye[1]/distance)*deg-pitch)<1e-6)
      assert.ok(Math.abs(Math.atan2(eye[0],eye[2])*deg-(yaw+heading-36))<1e-6)
      assert.ok(Math.abs(distance-distanceToEye)<1e-6)
      const file=year+'-'+pose+'.jpg',bytes=Buffer.from(data.split(',')[1],'base64')
      const frame={pose,seconds,heading,depth,eye:eye.map(v=>+v.toFixed(5)),distance:+distance.toFixed(5)}
      if(year===1944)assert.deepEqual(frame,report.frames.find(f=>f.frame.pose===pose).frame)
      await writeFile(out+'/'+file,bytes)
      report.frames.push({file,sha256:hash(bytes),frame})
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report.frames.length,arc?'photo orbit frames':'matched views at '+radius+' m',out)
}finally{await browser.close()}
