// BUILD=dist/Abyss.html RIG=1 OUT=results/pair-patrol node tools/pair-patrol.mjs
// DESKTOP=1 selects 1920×1080. SCALE=120 increases UI size. Omit RIG for the baseline build.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {patrolContact} from '../historical.js'
import {vesselFor} from '../regions.js'

// NATIVE=1 requires a named hardware renderer. Fail on software fallback.
const native=process.env.NATIVE==='1'
const rig=process.env.RIG==='1'
const quality=process.env.QUALITY||'balanced'
assert.ok(['balanced','high','economy'].includes(quality))
const scale=Number(process.env.SCALE||100)
const viewport=process.env.DESKTOP==='1'?{width:1920,height:1080}:
  process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/pair-patrol'
const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const body=await readFile(file),url='http://localhost/play'
const report={sha256:hash(body),viewport,scale,quality,patrols:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:native?[]:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
report.browser=browser.version()
async function patrol(seed,id,name,label){
  const ship=vesselFor({region:2,transit:''},id)
  assert.equal(ship.name,name)
  const shafts=id==='C04'?['Screw']:['Port','Starboard']
  const run={seed,id,ship,shots:[]}
  report.patrols.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,quality})}]}
  ]}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(({length,shafts})=>{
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
        while(root&&root.userData.year!==1987)root=root.parent
        const box=root?.children[0]?.geometry?.boundingBox
        if(!box||Math.abs(box.max.z-box.min.z-length)>1)return result
        if(window.hull?.frame!==frame){
          const eye=root.worldToLocal(camera.position.clone())
          const center=root.position.clone().project(camera)
          window.hull={frame,calls:0,triangles:0,eye:eye.toArray(),center:center.toArray(),
            position:root.position.toArray(),length:box.max.z-box.min.z,angles:{},
            rangeStart:root.children[0].geometry.drawRange.start,
            lod:typeof root.userData.setHullDetail==='function'}
        }
        if(shafts.includes(m.name)&&m.visible&&stats.triangles>triangles){
          window.hull.angles[m.name]=m.rotation.z
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },{length:ship.length,shafts})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter')
  const press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  async function shot(name,photo=false,ms=1200){
    await p.waitForSelector(photo?'#photoTools:visible':'#game.exterior #sea:visible')
    await p.evaluate(()=>{window.hull=null})
    await tick(ms)
    const file=id+'-'+name+'.jpg'
    const data=await p.screenshot({quality:92,path:out+'/'+file})
    const draw=await p.evaluate(()=>window.hull)
    const subject=await p.textContent(photo?'#subject':'#watch span')
    const clock=await p.textContent('#clock')
    run.shots.push({file,subject,clock,draw,sha256:hash(data)})
    console.log(name,subject,clock,draw?.eye)
    assert.ok(subject.includes(label),subject)
    assert.ok(draw?.triangles>0)
    if(rig){
      assert.ok(draw.lod)
      if(!photo&&quality==='economy')assert.ok(draw.rangeStart>0)
      if(photo&&name==='beam')assert.equal(draw.rangeStart,0)
      assert.equal(draw.calls,1+shafts.length)
      for(const shaft of shafts)assert.ok(Number.isFinite(draw.angles[shaft]),file+' missing '+shaft)
    }
    assert.ok(draw.center.every(x=>Math.abs(x)<1))
    assert.ok(await p.locator('#sea').evaluate(c=>!c.getContext('webgl2').isContextLost()))
    return draw
  }
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await use('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const row=p.locator('#unitList [data-unit='+id+']')
    run.contact=await row.innerText()
    assert.ok(run.contact.includes(name),run.contact)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  if(process.env.DAMAGE==='1'){
    // A legacy scenario 1 journal. No outcome or simulated vessel data injected.
    const raw='[1,1,16,[[0,"offshore",0],[0,"select","C04"],[0,"fire",null]],1588079568]'
    assert.equal(decodeBattle(raw).state.time,16)
    await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
    await p.reload()
    await use('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell [data-act=pause].active')
    await follow()
    await shot('before')
    await press('Space')
    for(const second of [17,18,19,20]){
      await shot('t'+second,false,1000)
      assert.equal(await p.textContent('#clock'),'00:'+second)
    }
    await press('Space')
    const degrees=run.shots.map(s=>s.draw.angles.Screw*180/Math.PI)
    run.rotation=degrees.slice(1).map((angle,i)=>(angle-degrees[i]+360)%360)
    console.log(run.rotation)
    assert.ok(Math.abs(run.rotation[0]-120)<.01)
    assert.ok(Math.abs(run.rotation.at(-1)-27)<.01)
    assert.match(await p.textContent('#watch'),/Damaged/i)
    await press('Home')
    await tick(1200)
    run.home=await p.textContent('#watch span')
    assert.match(run.home,/Sable/)
    await p.close()
    return
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await use('#advancedPlan')
  await p.fill('#encounterNumber',String(seed))
  await use('#advancedPlan')
  assert.match(await p.textContent('#planFacts'),/1987/)
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  await follow()
  const initial=await shot('exterior')
  await press('Space')
  const moving=await shot('moving',false,1000)
  run.renderer=await p.locator('#sea').evaluate(c=>{
    const gl=c.getContext('webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):null
  })
  if(native){
    assert.ok(run.renderer,'WebGL renderer unavailable')
    assert.doesNotMatch(run.renderer,/swiftshader|llvmpipe|softpipe|software|WARP|Microsoft Basic Render/i)
  }
  assert.notDeepEqual(moving.position,initial.position)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  const clock=await p.textContent('#clock')
  assert.equal(clock,'00:01')
  await press('p')
  const angle=async(name,zoom)=>{
    await p.selectOption('#orbit',name)
    await tick(1200)
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:zoom})
    return shot(name,true)
  }
  const beam=await angle('beam',-490)
  // Check the same frozen pose at maximum zoom-out, then return to the beam.
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:2000})
  const far=await shot('wide',true)
  assert.ok(Math.hypot(...far.eye)>Math.hypot(...beam.eye)*1.5)
  assert.deepEqual(far.angles,beam.angles)
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:-2000})
  const near=await shot('near',true)
  assert.equal(near.triangles,beam.triangles)
  assert.deepEqual(near.angles,beam.angles)
  async function drag(dx,dy){
    const x=viewport.width/2,y=viewport.height/2
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+dx,y+dy)
    await p.mouse.up()
  }
  await drag(0,id==='C04'?32:135)
  const deck=await shot('deck',true)
  const quarter=await angle('quarter',-110)
  await drag(228,16)
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:-240})
  const stern=await shot('stern',true)
  if(id==='P9'){
    await drag(0,-76)
    const below=await shot('submerged',true)
    assert.ok(below.eye[1]<-5)
    assert.deepEqual(below.angles,moving.angles)
  }
  assert.ok(stern.eye[2]>35&&stern.eye[0]>25)
  assert.ok(Math.abs(beam.eye[2])<8&&beam.eye[0]>50)
  assert.ok(deck.eye[1]>25&&Math.abs(deck.eye[2])<8)
  assert.ok(quarter.eye[2]<-35&&quarter.eye[0]>35)
  if(rig)for(const shaft of shafts)assert.notEqual(initial.angles[shaft],moving.angles[shaft],shaft)
  await press('Escape')
  const returned=await shot('returned')
  assert.ok(returned.eye.every((v,i)=>Math.abs(v-moving.eye[i])<.01))
  for(const paused of [beam,deck,quarter,stern,returned]){
    assert.deepEqual(paused.position,moving.position)
    assert.deepEqual(paused.angles,moving.angles)
  }
  await press('Home')
  await tick(1200)
  run.home=await p.textContent('#watch span')
  assert.match(run.home,/Sable/i)
  await p.screenshot({quality:92,path:out+'/'+id+'-home.jpg'})
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  assert.equal(await p.textContent('#clock'),clock)
  await press('Escape')
  await use('[data-act=quit]')
  await use('[data-act=leaveBattle]')
  const resume='[data-act=continueBattle]'
  await p.waitForSelector(resume+':visible')
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const saved=await journal()
  const {state}=decodeBattle(saved)
  assert.equal(state.time,1)
  run.speed=state.contacts.find(c=>c.id===id).speed
  run.journalSha256=hash(saved)
  await p.reload()
  await use(resume)
  await p.waitForSelector('#game.patrolShell')
  assert.equal(await p.textContent('#clock'),clock)
  await follow()
  const restored=await shot('restored')
  assert.equal(restored.triangles,moving.triangles)
  // A reload starts on the saved tick without a fractional frame.
  if(rig){
    const ref=patrolContact(ship,1987)
    ref.userData.spinScrew(1,run.speed,0,10)
    for(const shaft of shafts)assert.equal(restored.angles[shaft],ref.getObjectByName(shaft).rotation.z)
  }
  assert.equal(await journal(),saved)
  await p.close()
}
try{
  await patrol(1,'C04','Victor III','Petrel')
  if(process.env.DAMAGE!=='1')await patrol(53,'P9','Oberon','Transit')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
