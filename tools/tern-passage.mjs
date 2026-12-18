// #397, #215. A player selects Tern four seconds before the group's arrival.
// BUILD=dist/Abyss.html OUT=results/tern-passage node tools/tern-passage.mjs
// CLIP=1 additionally records the approach and arrival through ffmpeg.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {vesselFor,regions} from '../regions.js'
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

const out=process.env.OUT||'results/tern-passage',url='http://localhost/play'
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
while(s.time<504)tick()
report.ship=vesselFor(s.battle.c,'C06')
report.modelYear=regions[s.battle.c.region].year
assert.equal(report.ship.name,'Krivak I')
const actor=()=>s.contacts.find(v=>v.id==='C06')
report.underway=structuredClone(actor())
tick()
const expected=save()
report.anchored=actor()
assert.ok(report.underway.speed>0)
assert.equal(report.anchored.speed,0)
assert.equal(report.anchored.atAnchor,true)
report.date=campaignStamp(s,true)
assert.equal(report.date,'18 June 1984 · 06:08:25 UTC')
await writeFile(out+'/before.json',raw+'\n')
await writeFile(out+'/after.json',expected+'\n')
async function play(quality){
  const width=1440,height=900
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:100,quality})}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  await p.addInitScript(({length,year})=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const stats=r.info.render
        const {frame,calls,triangles}=stats
        const result=draw.apply(this,arguments)
        if(!camera.isPerspectiveCamera)return result
        let root=m
        while(root&&root.userData.year!==year)root=root.parent
        const box=root?.children[0]?.geometry?.boundingBox
        if(!box||Math.abs(box.max.z-box.min.z-length)>1)return result
        if(window.hull?.frame!==frame){
          const eye=root.worldToLocal(camera.position.clone())
          const center=root.position.clone().project(camera)
          window.hull={frame,calls:0,triangles:0,eye:eye.toArray(),center:center.toArray(),
            position:root.position.toArray(),length:box.max.z-box.min.z}
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },{length:report.ship.length,year:report.modelYear})
  const video=process.env.CLIP==='1'?spawn('ffmpeg',[
    '-v','error','-y','-f','image2pipe','-r','20','-vcodec','mjpeg','-i','-',
    '-pix_fmt','yuv420p','-vcodec','libx264','-threads','2','-crf','20','-movflags','+faststart',
    out+'/'+quality+'.mp4'
  ],{stdio:['pipe','inherit','inherit']}):null
  const done=video&&once(video,'close')
  async function advance(){
    if(!video)return p.clock.fastForward(1000)
    for(let i=0;i<20;i++){
      const jpeg=await p.screenshot({type:'jpeg',quality:91})
      if(!video.stdin.write(jpeg))await once(video.stdin,'drain')
      await p.clock.fastForward(50)
    }
  }
  const run={quality,width,height,shots:[]}
  async function shot(key){
    const file=quality+'-'+key+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:90})
    const draw=await p.evaluate(()=>window.hull)
    console.log(file,draw?.eye)
    run.shots.push({file,draw,sha256:createHash('sha256').update(data).digest('hex')})
    if(key!=='failure'){
      assert.ok(draw?.triangles>0)
      assert.equal(draw.calls,1)
      assert.ok(draw.center.every(x=>Math.abs(x)<1))
    }
  }
  report.runs.push(run)
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(501))
    await use('#contactToggle')
    const row='#unitList [data-unit=C06]'
    run.row=await p.innerText(row)
    assert.match(run.row,/Tern/i)
    await use(row)
    if(await p.isVisible('#patrolDesk'))await press('Escape')
    await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
    await use('[data-act=foeCam]')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(100)
    run.before=await p.innerText('#watch')
    assert.match(run.before,/Tern/i)
    assert.match(run.before,/Under way/i)
    for(let t=501;t<504;t++){
      assert.equal(await p.innerText('#clock'),clock(t))
      await shot(String(t))
      if(t===501)await use('[data-act=pause]')
      await advance()
    }
    assert.equal(await p.innerText('#clock'),clock(504))
    await shot('before')
    await advance()
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(505))
    run.after=await p.innerText('#watch')
    assert.match(run.after,/At anchor/i)
    await shot('after')
    if(video){
      const end=await p.screenshot({type:'jpeg',quality:91})
      for(let i=0;i<10;i++)video.stdin.write(end)
      video.stdin.end()
      assert.equal((await done)[0],0)
    }
    await press('Home')
    await press('k')
    await p.waitForSelector('#allLog:visible')
    run.arrival=await p.locator('#allLog [data-time="505"]').allInnerTexts()
    console.log(quality,run.arrival)
    assert.equal(run.arrival.filter(v=>v.includes('Kelda and Tern · At anchor.')).length,1)

    await press('Escape')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    assert.equal(saved,expected)
    assert.deepEqual(loadCaptain({getItem:()=>saved}).replay.state,s)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(505))
    run.restored=true
    await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
    await use('[data-act=foeCam]')
    await p.clock.fastForward(100)
    assert.match(await p.innerText('#watch'),/Tern/i)
    assert.match(await p.innerText('#watch'),/At anchor/i)
    await shot('restored')
    // Photo mode forces High detail. Use the live exterior controls in both runs.
    await p.mouse.move(720,450)
    await p.mouse.down()
    await p.mouse.move(652,505)
    await p.mouse.up()
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:-335})
    await p.clock.fastForward(1200)
    await shot('quarter')
    assert.ok(Math.hypot(...run.shots.at(-1).draw.eye)<120)
  }catch(e){await shot('failure');throw e}
  finally{video?.stdin.end();await p.close()}
}
try{
  await play('high')
  await play('economy')
  assert.deepEqual(report.errors,[])
  const poses=run=>run.shots.map(({draw})=>[draw.eye,draw.position])
  assert.deepEqual(poses(report.runs[0]),poses(report.runs[1]))
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
