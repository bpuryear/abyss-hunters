// #60 #397. External art staging only. Re-render the same paused patrol scene,
// then detach both props. No aircraft orders, contacts or gameplay state.
// BUILD=dist/Abyss.html OUT=results/kite-patrol node tools/kite-patrol.mjs
// Set FILM=Patrol.mp4 for a silent 9 s High pass instead of the still suite.
// Requires ffmpeg with libx264. FILM_FRAMES=3 limits this to a smoke test.
// Give each concurrent invocation its own OUT for report.json.
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {build} from 'esbuild'
import {vesselFor} from '../regions.js'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain,captainKey} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {campaignStamp} from '../captain-calendar.js'
import {clock} from '../operations.js'

const film=process.env.FILM
const injected=await build({bundle:true,write:false,format:'iife',stdin:{resolveDir:process.cwd(),contents:`
import {navalKite} from './models/naval-kite.js'
import {kiteWash} from './models/kite-wash.js'
import {eyeWave} from './float.js'
const events=window.__THREE_DEVTOOLS__=new EventTarget()
events.addEventListener('observe',({detail:r})=>{
  if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
  const draw=r.renderBufferDirect
  let view
  r.renderBufferDirect=function(camera,scene,g,material,m){
    const result=draw.apply(this,arguments)
    if(camera.isPerspectiveCamera&&material.uniforms?.seaFrame&&g.type==='PlaneGeometry')
      view={scene,camera,water:m}
    return result
  }
  const aircraft=navalKite(),wash=kiteWash()
  // Integrate the spinning blades across a 1/50 s shutter in one render.
  // Relative local rotations follow each head through its own counterrotation.
  if(${!!film}){
    const {upper,lower}=aircraft.userData
    for(const head of [upper,lower]){
      head.material.transparent=true
      head.material.depthWrite=false
      head.material.opacity=.12
      for(let i=-5;i<=5;i++)if(i){
        const blade=head.clone(false)
        blade.position.set(0,0,0)
        blade.rotation.y=i*8*Math.PI/(50*11)
        head.add(blade)
      }
    }
  }
  window.stage=({pose,near,anchor})=>{
    const {scene,camera,water}=view
    const u=water.material.uniforms
    if(u.front.value.y)throw Error('Fixture requires no moving storm front')
    let position,center
    if(pose){
      const [time,range,right,altitude,yaw,bank,strength,pitch=0]=pose
      const forward=camera.getWorldDirection(camera.position.clone()).setY(0).normalize()
      const side=forward.clone().cross(camera.up)
      aircraft.position.copy(camera.position).addScaledVector(forward,range).addScaledVector(side,right)
      aircraft.position.y=u.water.value+altitude
      if(anchor)aircraft.position.fromArray(anchor)
      aircraft.rotation.set(pitch,Math.atan2(-forward.x,-forward.z)+yaw,bank,'YXZ')
      aircraft.userData.sample(time,1,near)
      position=aircraft.position.toArray()
      center=aircraft.position.clone().project(camera).toArray()
      wash.position.copy(aircraft.position).setY(u.water.value)
      wash.userData.sample(time,strength,near,(dx,dz)=>eyeWave(
        {x:wash.position.x+dx,z:wash.position.z+dz},water.position,u.seaFrame.value,
        u.t.value,()=>u.storm.value,water.geometry.parameters.widthSegments,u.regionalSea.value))
      scene.add(aircraft,wash)
    }
    try{
      r.render(scene,camera)
      const {calls,triangles}=r.info.render
      return {calls,triangles,position,center,camera:camera.position.toArray(),water:u.water.value,
        time:u.t.value,segments:water.geometry.parameters.widthSegments}
    }finally{
      scene.remove(aircraft,wash)
      if(aircraft.parent||wash.parent)throw Error('Props remained in scene')
    }
  }
})
`}})
// Seconds, forward and lateral metres in the parked camera's horizontal plane,
// altitude above mean water, yaw relative to view, bank (radians), wash.
const poses={
  empty:null,
  approach:[0,144,-24,42,2.75,0,0],
  bank:[4,84,-11,31,2.14,.41,0],
  descend:[9,58,-22,16,-1.6,.06,.34],
  hover:[14,51,-12,6,-1.31,0,1],
  recall:[21,83,-12,31,-.59,.28,0],
  clear:null
}

const out=process.env.OUT||'results/kite-patrol',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
const s=startCareerPatrol('raider'),career={version:2,name:'Reid',seed:7}
const inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  record(inputs,s,key,value)
  if(key==='select')s.battle.selected=value
  else assert.notEqual(order(s,key,value),false)
}
function tick(){step(s);respond(s)}
function save(){
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar(career,[],s,inputs,null,storage).ok)
  return storage.raw
}
issue('speed',0)
while(s.time<501){
  if([420,432,444,456].includes(s.time))issue('survey','Sonar')
  tick()
}
const raw=save()
issue('select','C06')
report.ship=vesselFor(s.battle.c,'C06')
report.date=campaignStamp(s,true)
assert.equal(report.date,'18 June 1984 · 06:08:21 UTC')
assert.equal(report.ship.name,'Krivak I')
const expected=save()
// Decelerate into station, drift in ground effect, then accelerate away.
// Squared distances give zero closing speed at either end of the hover.
function flight(t){
  const a=Math.max(0,1-t/4),b=Math.max(0,(t-5.5)/3.5)
  const ease=x=>x*x*(3-2*x)
  const settle=ease(Math.min(1,Math.max(0,(t-2)/4)))
  const bank=Math.sin(Math.PI*b)
  return [t,51+21*a*a+15*b*b,-12-25*a*a+39*b*b+.26*Math.sin(2*t),
    6+14*a*a+11*b*b+.13*Math.sin(3*t),
    -2.15+.75*settle+.41*ease(b),.12*Math.sin(Math.PI*a)+.31*bank+.012*Math.sin(4*t),
    (1-ease(a))*(1-ease(b)),.135*Math.sin(Math.PI*a)-.21*bank]
}
async function capture(p,run){
  const frames=Number(process.env.FILM_FRAMES||270)
  assert.ok(Number.isInteger(frames)&&frames>=1&&frames<=270)
  async function* sequence(){
    for(let i=0;i<frames;i++){
      const draw=await p.evaluate(pose=>window.stage({pose,near:true}),flight(i/30))
      assert.ok(draw.center.every(x=>Math.abs(x)<1))
      assert.equal(draw.segments,300)
      assert.equal(await p.innerText('#watch'),run.hud)
      assert.equal(await p.innerText('#clock'),clock(501))
      if(i%30===0)console.log('Frame',i,draw.center)
      yield await p.screenshot({type:'jpeg',quality:94})
    }
  }
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30',
    '-vcodec','mjpeg','-i','pipe:0','-vf','scale=960:600:flags=lanczos','-pix_fmt','yuv420p',
    '-c:v','libx264','-threads','2','-crf','16','-maxrate','3200k','-bufsize','3200k',
    '-movflags','+faststart',film],{stdio:['pipe','ignore','inherit']})
  const done=new Promise((resolve,reject)=>{
    encoder.on('error',reject)
    encoder.on('close',code=>code===0?resolve():reject(Error('ffmpeg exit '+code)))
  })
  await Promise.all([pipeline(sequence(),encoder.stdin),done])
  await p.evaluate(()=>window.stage({pose:null}))
  run.film={file:film,frames,fps:30}
}
async function play(quality){
  const width=1440,height=900
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:100,quality})}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  await p.addInitScript({content:injected.outputFiles[0].text})
  const run={quality,width,height,shots:[]}
  report.runs.push(run)
  async function shot(key,pose=null,anchor){
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const draw=await p.evaluate(args=>window.stage(args),{pose,near:quality==='high',anchor})
    const file=quality+'-'+key+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:89,animations:'disabled'})
    const sha256=createHash('sha256').update(data).digest('hex')
    console.log(file,draw.calls,draw.center,sha256.slice(0,8))
    run.shots.push({file,pose,draw,sha256})
    assert.equal(await p.innerText('#watch'),run.hud)
    assert.equal(await p.innerText('#clock'),clock(501))
    const first=run.shots[0]
    if(key==='low'||key==='offStern'){
      if(anchor)assert.deepEqual(draw.position,anchor)
      assert.ok(draw.camera[1]<first.draw.camera[1]-7)
    }else assert.deepEqual(draw.camera,first.draw.camera)
    if(pose){
      assert.ok(draw.center.every(x=>Math.abs(x)<1))
      assert.ok(draw.calls>first.draw.calls)
      assert.notEqual(sha256,first.sha256)
    }else{
      assert.deepEqual(draw,first.draw)
      assert.equal(sha256,first.sha256)
    }
  }
  async function exterior(){
    await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
    await use('[data-act=foeCam]')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(100)
    assert.match(await p.innerText('#watch'),/Tern/i)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#contactToggle')
    const row='#unitList [data-unit=C06]'
    assert.match(await p.innerText(row),/Tern/i)
    await use(row)
    if(await p.isVisible('#patrolDesk'))await press('Escape')
    await exterior()
    run.hud=await p.innerText('#watch')
    assert.match(run.hud,/Under way/i)
    if(film)return await capture(p,run)
    for(const [key,pose] of Object.entries(poses))await shot(key,pose)
    assert.equal(run.shots[0].draw.segments,quality==='high'?300:100)
    await press('Home')
    await p.clock.fastForward(100)
    run.home=await p.innerText('#watch')
    assert.doesNotMatch(run.home,/Tern/i)
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    assert.ok(saved===expected,'Save diverged from simulation')
    assert.deepEqual(loadCaptain({getItem:()=>saved}).replay.state,s)
    await p.reload()
    await use('#continueCareer')
    await exterior()
    await shot('restored')
    await shot('repeat',poses.hover)
    const hover=run.shots.find(v=>v.pose===poses.hover)
    assert.deepEqual(run.shots.at(-1).draw,hover.draw)
    assert.equal(run.shots.at(-1).sha256,hover.sha256)
    assert.equal(hover.draw.calls,run.shots.find(v=>v.pose===poses.bank).draw.calls+2)
    await p.evaluate(()=>window.stage({pose:null}))
    run.restored=true
    // Move only the observer via the player's normal free orbit.
    await p.mouse.move(720,390)
    await p.mouse.down()
    await p.mouse.move(720,376)
    await p.mouse.up()
    for(let i=0;i<12;i++)await p.clock.fastForward(120)
    await shot('low',poses.hover,hover.draw.position)
    await shot('offStern',[12.017,55,-21,8,-1.17,.065,.76])
  }finally{await p.close()}
}
try{
  await play('high')
  if(!film)await play('economy')
  assert.deepEqual(report.errors,[])
  const placement=run=>run.shots.map(({draw})=>[draw.camera,draw.position])
  if(!film)assert.deepEqual(...report.runs.map(placement))
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
