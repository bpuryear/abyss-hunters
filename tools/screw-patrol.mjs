// BUILD=dist/Abyss.html OUT=results/screw-patrol node tools/screw-patrol.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

const viewport={width:1440,height:900},url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),out=process.env.OUT||'results/screw-patrol'
const ship=vesselFor({region:2,transit:''},'C04')
assert.equal(ship.name,'Victor III')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  frames:[],errors:[],passed:false}
try{
  const p=await browser.newPage({offline:true,viewport})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Observe fresh draw calls. Frozen, settled frames can skip rendering entirely.
  await p.addInitScript(length=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const result=draw.apply(this,arguments)
        if(m.name!=='Screw'||!m.isMesh||!camera.isPerspectiveCamera)return result
        const hull=m.parent,root=hull.parent,box=hull.geometry?.boundingBox
        if(root.userData.year!==1987||root.children[0]!==hull||!box||Math.abs(box.max.z-box.min.z-length)>1)return result
        const center=m.position.clone().setFromMatrixPosition(m.matrixWorld)
        window.screw={id:m.id,position:m.position.toArray(),angle:m.rotation.z,
          distance:center.distanceTo(camera.position),ndc:center.project(camera).toArray()}
        return result
      }
    })
  },ship.length)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const key=k=>p.keyboard.press(k)
  async function sample(stage,ms,capture=false){
    await p.evaluate(()=>{window.screw=null})
    await p.clock.fastForward(ms)
    const draw=await p.evaluate(()=>window.screw)
    assert.ok(draw,stage+' missing C04 screw draw')
    const frame={stage,clock:await p.textContent('#clock'),...draw}
    report.frames.push(frame)
    console.log(stage,frame.clock,frame.angle,frame.ndc)
    assert.ok(draw.ndc.every(n=>Math.abs(n)<1),stage+' screw outside camera')
    const [x,y,z]=draw.position
    assert.ok(x===0&&y===0&&z>ship.length*.47&&z<=ship.length*.5,'stern axis')
    assert.equal(draw.id,report.frames[0].id)
    if(capture){
      frame.file='C04-'+stage+'.png'
      await p.screenshot({path:out+'/'+frame.file})
    }
    return frame
  }
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+30000))
  await enter('#newPatrol')
  await enter('[data-act=planner]')
  await enter('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await enter('#advancedPlan')
  await p.fill('#encounterNumber','1')
  await enter('#advancedPlan')
  assert.match(await p.textContent('#planFacts'),/1987/)
  await enter('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await p.clock.fastForward(100)
  await key('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await key('v')
  await enter('#stationsToggle')
  await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  const row=p.locator('#unitList [data-unit=C04]')
  assert.ok((await row.innerText()).includes(ship.name))
  await row.press('Enter')
  if(await p.isVisible('#patrolDesk'))await key('Escape')
  const start=await sample('paused',1200)
  assert.match(await p.textContent('#watch span'),/Petrel/)
  await key('Space')
  const live=await sample('running',1000)
  assert.equal(start.clock,'00:00')
  assert.equal(live.clock,'00:01')
  // Seven identical blades repeat every 2π/7.
  assert.ok(Math.abs(Math.sin(3.5*(live.angle-start.angle)))>.01,'no visible blade displacement')
  await key('Space')
  await p.waitForSelector('[data-act=pause].active')
  await key('p')
  const orbit=p.locator('#photoTools #orbit')
  await orbit.selectOption('beam')
  const beam=await sample('beam',1600,true)
  assert.equal(await p.textContent('#subject'),'Petrel')
  // Drag from the beam toward local +Z and zoom toward the stern.
  await p.mouse.move(720,450)
  await p.mouse.down()
  await p.mouse.move(936,438)
  await p.mouse.up()
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:-900})
  await p.mouse.move(1,1)
  const stern=await sample('stern',1600,true)
  assert.ok(stern.distance<beam.distance*.6)
  assert.equal(stern.clock,beam.clock)
  assert.equal(beam.angle,live.angle)
  assert.equal(stern.angle,beam.angle)
  await key('Escape')
  await p.waitForSelector('[data-act=pause].active')
  assert.equal(await p.textContent('#clock'),live.clock)
  // Compression advances the patrol much faster, but one wall second
  // at Petrel's steady speed must produce the same blade displacement.
  for(let i=0;i<4;i++)await key('t')
  assert.equal(await p.innerText('[data-act=rate]'),'16×')
  await key('Space')
  const fast=await sample('compressed',1000)
  assert.equal(fast.clock,'00:17')
  assert.ok(Math.abs(fast.angle-live.angle-(live.angle-start.angle))<1e-6)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
