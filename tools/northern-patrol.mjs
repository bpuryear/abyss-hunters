// BUILD=dist/Abyss.html RIG=1 OUT=results/northern-patrol node tools/northern-patrol.mjs
// QUALITY=economy checks the reduced detail range. BASELINE=path/to/report.json compares journals and poses.
// DESKTOP=1 selects 1920×1080. SCALE=120 increases UI size. Omit RIG for the baseline build.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {vesselFor} from '../regions.js'

// NATIVE=1 requires a named hardware renderer. Fail on software fallback.
const native=process.env.NATIVE==='1'
const rig=process.env.RIG==='1'
const quality=process.env.QUALITY||'high'
assert.ok(['balanced','high','economy'].includes(quality))
const baseline=process.env.BASELINE&&JSON.parse(await readFile(process.env.BASELINE,'utf8'))
const jpeg=quality==='economy'?58:72
const scale=Number(process.env.SCALE||100)
const viewport=process.env.DESKTOP==='1'?{width:1920,height:1080}:
  process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/northern-patrol'
const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const body=await readFile(file),url='http://localhost/play'
const report={sha256:hash(body),viewport,scale,quality,rig,patrols:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:native?[]:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
report.browser=browser.version()
async function patrol(model){
  const seed=4,id='P5',transit='transit-'+model
  const ship=vesselFor({region:2,transit},id)
  const run={seed,id,ship,shots:[]}
  report.patrols.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,quality})}]}
  ]}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(model=>{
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
        if(root?.userData.naval!==model)return result
        if(window.hull?.frame!==frame){
          const eye=root.worldToLocal(camera.position.clone())
          const center=root.position.clone().project(camera)
          window.hull={frame,calls:0,triangles:0,eye:eye.toArray(),center:center.toArray(),
            position:root.position.toArray(),full:g.index.count/3,samples:[]}
          // Measure a blade in local space so hull roll cannot pass as screw rotation.
          const points=g.attributes.position
          for(const {start,end,pivot} of root.userData.screws??[]){
            let sample
            for(let i=start;i<end;i++){
              const x=points.getX(i),y=points.getY(i)
              const d=Math.hypot(x-pivot[0],y-pivot[1])
              if(d>.5&&g.index.array.subarray(0,g.drawRange.count).includes(i)){
                sample={i,x,y,radius:d,z:points.getZ(i)}
                break
              }
            }
            window.hull.samples.push(sample)
          }
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },model)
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
    const file=model+'-'+name+'.jpg'
    const data=await p.screenshot({quality:jpeg,path:out+'/'+file})
    const draw=await p.evaluate(()=>window.hull)
    const subject=await p.textContent(photo?'#subject':'#watch span')
    const clock=await p.textContent('#clock')
    run.shots.push({file,subject,clock,draw,sha256:hash(data)})
    console.log(name,subject,clock,draw?.eye)
    assert.ok(subject.includes(ship.name),subject)
    assert.ok(draw?.triangles>0)
    assert.equal(draw.calls,1)
    if(quality==='economy'&&!photo)assert.ok(draw.triangles<draw.full,file)
    else assert.equal(draw.triangles,draw.full,file)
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
    assert.ok(run.contact.includes(ship.name),run.contact)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.selectOption('#transitHull',transit)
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
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:-1500})
  const close=await shot('sail',true)
  assert.ok(Math.hypot(...close.eye)<Math.hypot(...beam.eye))
  if(rig&&quality==='high'){
    assert.equal(initial.samples.length,model==='typhoon'?2:1)
    initial.samples.forEach((a,j)=>{
      const b=moving.samples[j]
      assert.ok(a&&b,model+' missing screw '+j)
      assert.equal(a.i,b.i)
      assert.ok(Math.abs(a.radius-b.radius)<.001)
      assert.equal(a.z,b.z)
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>.01)
    })
  }
  await press('Escape')
  const returned=await shot('returned')
  assert.deepEqual(beam.samples,close.samples)
  assert.ok(returned.eye.every((v,i)=>Math.abs(v-moving.eye[i])<.01))
  for(const paused of [beam,close,returned]){
    assert.deepEqual(paused.position,moving.position)
    if(quality!=='economy'||paused===returned)assert.deepEqual(paused.samples,moving.samples)
  }
  await press('Home')
  await tick(1200)
  run.home=await p.textContent('#watch span')
  assert.match(run.home,/Sable/i)
  await p.screenshot({quality:jpeg,path:out+'/'+model+'-home.jpg'})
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
  assert.equal(state.battle.c.transit,transit)
  assert.equal(state.battle.c.region,2)
  assert.equal(await journal(),saved)
  if(baseline){
    assert.ok(baseline.passed)
    assert.deepEqual(baseline.viewport,viewport)
    const previous=baseline.patrols.find(v=>v.ship.model===model)
    assert.equal(run.journalSha256,previous.journalSha256)
    const poses=v=>v.shots.map(({clock,subject,draw})=>[clock,subject,draw.position,draw.eye,draw.calls])
    assert.deepEqual(poses(run),poses(previous))
  }
  await p.close()
}
try{
  for(const model of ['alfa','kilo','typhoon','resolution'])await patrol(model)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
