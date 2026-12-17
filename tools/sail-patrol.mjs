// BUILD=dist/Abyss.html OUT=results/sail-patrol node tools/sail-patrol.mjs
// DESKTOP=1 selects 1920 × 1080. SCALE=120 exercises larger UI text.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const viewport=process.env.DESKTOP==='1'?{width:1920,height:1080}:process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/sail-patrol',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const scale=Number(process.env.SCALE||100)
const report={sha256:hash(body),viewport,scale,shots:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const stats=r.info.render
        const {frame,calls,triangles}=stats
        const result=draw.apply(this,arguments)
        if(!camera.isPerspectiveCamera)return result
        if(window.hull?.frame!==frame)window.hull={frame,calls:0,triangles:0,eye:camera.position.toArray()}
        // The player's submarine sits at the horizontal origin. Exclude mast fittings.
        if(m.isMesh&&m.parent.userData.subFinish&&m.parent.position.x===0&&m.parent.position.z===0){
          window.hull.vertices=g.attributes.position.count
          window.hull.calls+=stats.calls-calls
          window.hull.triangles+=stats.triangles-triangles
        }
        return result
      }
    })
  })
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter')
  const press=k=>p.keyboard.press(k)
  const tick=()=>p.clock.fastForward(1200)
  const state=async()=>({clock:await p.innerText('#clock'),heading:await p.innerText('#headingVal'),
    depth:await p.innerText('#depthVal')})
  async function shot(name,photo=false){
    await p.waitForSelector(photo?'#photoTools:visible':'#game.exterior #sea:visible')
    await tick()
    const file=name+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:97})
    const draw=await p.evaluate(()=>window.hull)
    const subject=await p.innerText(photo?'#subject':'#watch span')
    const entry={file,subject,...await state(),draw,sha256:hash(data)}
    report.shots.push(entry)
    console.log(entry)
    assert.match(subject,photo?/^SABLE$/:/Your boat · Sable/i)
    assert.equal(draw.calls,1)
    assert.ok(draw.triangles>0)
    assert.equal(draw.vertices,draw.triangles*3)
    assert.equal(draw.triangles,report.shots[0].draw.triangles)
    assert.ok(await p.locator('#sea').evaluate(c=>!c.getContext('webgl2').isContextLost()))
    return draw
  }
  await use('#newCareer')
  await p.fill('#captainName','Reid')
  await use('#choosePatrol')
  await use('[data-war=raider]')
  await use('#sailWar')
  await p.waitForSelector('#game.patrolShell #map:visible')
  if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
  await tick()
  report.initial=await state()
  await press('v')
  const patrol=await shot('patrol')
  await press('p')
  await p.selectOption('#orbit','beam')
  await p.mouse.move(viewport.width/2,viewport.height/2)
  await p.mouse.wheel(0,-450)
  await tick()
  const beam=await shot('beam',true)
  assert.ok(Math.abs(beam.eye[2])<.01&&beam.eye[0]<100)
  await p.selectOption('#orbit','low')
  await p.mouse.move(viewport.width/2,viewport.height/2)
  await p.mouse.down()
  await p.mouse.move(viewport.width/2-27,viewport.height/2+7)
  await p.mouse.up()
  await p.mouse.wheel(0,-850)
  await tick()
  const quarter=await shot('quarter',true)
  assert.ok(quarter.eye[0]>45&&quarter.eye[0]<55&&quarter.eye[2]<-45)
  await use('[data-act=leavePhoto]')
  const returned=await shot('returned')
  assert.deepEqual(returned.eye,patrol.eye)
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  assert.deepEqual(await state(),report.initial)
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
  await press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const saved=await journal()
  assert.equal(JSON.parse(saved).journal[0].mission,'raider')
  await p.reload()
  await use('#continueCareer')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await tick()
  report.restored=await state()
  assert.deepEqual(report.restored,report.initial)
  await press('v')
  assert.deepEqual((await shot('resumed')).eye,patrol.eye)
  assert.equal(await journal(),saved)
  report.journalSha256=hash(saved)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
