// OUT=results/motion node tools/transit-selection.mjs 4 --motion
// Offline exterior replay. Hold only the displayed subject for the rest control.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile,writeFile,mkdtemp,rm} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const seed=Number(process.argv[2]),fps=Number(process.env.FPS||8)
assert.ok([4,5].includes(seed)&&Number.isInteger(fps)&&fps>=1)
const viewport={width:1440,height:900},out=process.env.OUT||'results/motion'
await mkdir(out,{recursive:true})
const source=await readFile('ocean.js','utf8')
const marker='renderer.render(scene,camera)'
assert.equal(source.split(marker).length,2)
// Compare only the existing emitter's eligibility. This never edits game files.
const expanded=process.argv.includes('--expanded')
const baseline=process.argv.includes('--baseline')
assert.ok(!(expanded&&baseline))
const gate='focusedBreaker(unit,year)'
assert.equal(source.split(gate).length,2)
const variant=baseline?source.replace(gate,'naval'):expanded?source.replace(gate,
  "(naval||year===1987&&['Invincible','Iowa'].includes(unit?.name))"):source
const instrumented=variant
  .replace('breaker.begin()', 'breaker.begin();window.sprays=0')
  .replace('if(breaking)breaker.show', 'if(breaking)window.sprays++;if(breaking)breaker.show')
  .replace(marker,marker+`
window.stats={sprays:window.sprays,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  ...renderer.info.memory,slot:uniforms.breakerIndex.value,focus:focus?.id??null,
  eye:camera.position.toArray(),rotation:camera.quaternion.toArray()}`)
const probe=`
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {poseBuffer,sceneClock,positionOf} from './playback.js'
import {watchView} from './watch-view.js'
import {createOcean} from './ocean.js'
import {vesselFor} from './regions.js'
window.begin=({seed,fps,eco,angle,rest,control})=>{
  let random=383
  Math.random=()=>((random=Math.imul(1664525,random)+1013904223>>>0)/4294967296)
  const s=startEncounter(seed,false,0,true,control?'transit-perry':true)
  const id='P'+(seed+1), unit=vesselFor(s.battle.c,id)
  if(s.battle.wake)s.battle.wake.automatic=true
  s.battle.selected=id
  const start=positionOf(s.contacts.find(c=>c.id===id))
  const canvas=document.createElement('canvas')
  canvas.style.cssText='width:100vw;height:100vh;display:block'
  document.body.style.margin='0'
  document.body.replaceChildren(canvas)
  const draw=createOcean(canvas),poses=poseBuffer(),clock=sceneClock()
  draw.nativeWater=!eco
  draw.followBoat=true
  draw.preset(angle==='bow'?'quarter':angle)
  draw.cut()
  draw.sample(s)
  const orbit=angle==='bow'?{azimuth:.55,elevation:-.07,zoom:1}:undefined
  window.frame=(n,home=false)=>{
    const fraction=n%fps/fps
    if(n&&!fraction){
      poses.sample(s)
      step(s)
      respond(s)
      draw.sample(s)
    }
    const {pose,poseFraction}=poses.read(s,fraction)
    const view={...watchView(pose)}
    if(rest)view.contacts=view.contacts.map(c=>c.id===id?{...c,...start,speed:0}:c)
    const t=clock.advance(n?1000/fps:0,false)
    draw(view,t,eco,home?null:id,0,n/fps,false,false,0,undefined,fraction,orbit,false,poseFraction)
    return {...window.stats,t,subject:positionOf(view.contacts.find(c=>c.id===id)),
      width:canvas.width,height:canvas.height,jpeg:canvas.toDataURL('image/jpeg',.95).split(',')[1]}
  }
  return {id,name:unit.name,start}
}`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},
  bundle:true,format:'iife',write:false,minify:true,plugins:[{name:'measure',setup(b){
    b.onLoad({filter:/\/ocean\.js$/},()=>({contents:instrumented}))
  }}]})
// Camera coordinates are relative to Sable. With both scheduled ships on
// eastbound legs, the eye displacement must equal the subject displacement.
const pairs=new Map()
function checkMatch(key,frames){
  const other=pairs.get(key)
  if(!other){pairs.set(key,frames);return}
  for(const [i,a] of frames.entries()){
    const b=other[i]
    assert.equal(a.t,b.t)
    assert.ok(a.rotation.every((v,j)=>Math.abs(v-b.rotation[j])<1e-7))
    const eyeDistance=Math.hypot(...a.eye.map((v,j)=>v-b.eye[j]))
    const hullDistance=Math.hypot(a.subject.x-b.subject.x,a.subject.y-b.subject.y)
    assert.ok(Math.abs(eyeDistance-hullDistance)<1e-7)
  }
  pairs.delete(key)
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const angle of (process.env.ANGLES||'beam,bow,quarter').split(','))
 for(const quality of (process.env.QUALITY||'high,economy').split(','))
 for(const state of (process.env.STATES||'cruise,rest').split(',')){
  assert.ok(['beam','bow','quarter'].includes(angle)&&['high','economy'].includes(quality)&&['cruise','rest'].includes(state))
  const eco=quality==='economy',rest=state==='rest',control=process.env.CONTROL==='1'
  const page=await browser.newPage({viewport,offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:bundle.text})
  const config={seed,fps,eco,angle,rest,control,expanded,baseline}
  const ship=await page.evaluate(c=>window.begin(c),config)
  assert.equal(ship.name,control?'Oliver Hazard Perry':seed===4?'Invincible':'Iowa')
  const base=[out+'/'+ship.name.replaceAll(' ','_'),angle,quality,state].join('-')+(expanded?'-expanded':baseline?'-baseline':'')
  const frames=[]
  const tmp=await mkdtemp(out+'/frames-')
  try{
    for(let n=0;n<fps*12;n++){
      const before=performance.now()
      const {jpeg,...data}=await page.evaluate(i=>window.frame(i),n)
      const ms=performance.now()-before
      assert.equal(data.focus,ship.id)
      assert.equal(data.width,eco?480:1440)
      assert.equal(data.height,eco?300:900)
      assert.ok(Math.abs(data.t-n/fps)<1e-9)
      assert.equal(data.subject.speed,rest?0:ship.start.speed)
      if(rest||eco||!(control||expanded||seed===5&&!baseline))assert.equal(data.slot,-1)
      else assert.ok(data.slot>=0&&data.slot<3)
      assert.equal(data.sprays,data.slot<0?0:1)
      frames.push({...data,ms})
      await writeFile(tmp+'/'+n+'.jpg',Buffer.from(jpeg,'base64'))
      if(!n)console.log(base,ship.start.speed,data.calls,data.slot,ms)
    }
    // Return focus to Sable on the next tick, outside the encoded interval.
    const home=await page.evaluate(n=>{
      const {focus,slot,sprays,t}=window.frame(n,true)
      return {focus,slot,sprays,t}
    },fps*12)
    assert.equal(home.focus,null)
    assert.equal(home.slot,-1)
    assert.equal(home.sprays,0)
    await page.close()
    assert.deepEqual(errors,[])
    const last=frames.at(-1).subject
    const distance=Math.hypot(last.x-ship.start.x,last.y-ship.start.y)
    assert.ok(rest?distance===0:distance>0)
    checkMatch(angle+'-'+quality,frames)
    execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(fps),'-i',tmp+'/%d.jpg',
      '-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',base+'.mp4'])
    const log={config,ship,viewport,browser:browser.version(),bundle:createHash('sha256').update(bundle.contents).digest('hex'),distance,home,frames}
    await writeFile(base+'.json',JSON.stringify(log))
    console.log(base,distance,frames.reduce((a,f)=>a+f.ms,0)/1000)
  }finally{await rm(tmp,{recursive:true})}
 }
}finally{await browser.close()}
