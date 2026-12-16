// BUILD=dist/Abyss.html OUT=results/zoom node tools/zoom.mjs [model ...]
import {crossingHull,pacificStudies} from '../naval-register.js'
import {chromium} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const models=process.argv.slice(2)
const studies=models.length?models.map(id=>{
  const hull=crossingHull('transit-'+id)
  assert.ok(hull,'Unknown crossing model '+id)
  return hull
}):pacificStudies

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/zoom'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const {model:id,name,length} of studies){
  // A tall window lets shorter subjects cross 650 m within the wheel limits.
  // Keep the largest decks inside the transition at the starting zoom.
  const height=length<140?Math.max(1450,Math.ceil(128000/length)):length<180?1200:length>300?750:900
  const page=await browser.newPage({viewport:{width:960,height},offline:true})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/Abyss.html'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(()=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:renderer})=>{
      if(!renderer.isWebGLRenderer||renderer.domElement.id!=='sea')return
      // Record only hull meshes actually submitted to the renderer.
      const draw=renderer.renderBufferDirect
      renderer.renderBufferDirect=function(camera,scene,g,material,object){
        const root=object.parent
        const result=draw.apply(this,arguments)
        if(root?.userData.naval&&root.children[0]===object){
          window.drawnHull=root
          const box=g.boundingBox
          const deck=root.children.find(o=>o.userData.fitting)
          window.hullSample={frame:renderer.info.render.frame,geometry:g.id,
            length:box.max.z-box.min.z,deckTriangles:deck?.visible?deck.geometry.drawRange.count/3:0,distance:root.position.distanceTo(camera.position),
            start:g.drawRange.start,count:g.drawRange.count,total:g.index.count}
        }
        return result
      }
    })
  })
  const time=new Date('2026-01-01')
  await page.clock.install({time})
  await page.clock.pauseAt(new Date(+time+20000))
  await page.goto(url)
  await page.click('#newPatrol')
  await page.click('[data-act=planner]')
  await page.click('[data-mission=drill]')
  await page.selectOption('#transitHull','transit-'+id)
  await page.click('#advancedPlan')
  await page.fill('#encounterNumber','5')
  await page.click('#advancedPlan')
  await page.click('[data-act=launchPlan]')
  await page.clock.fastForward(100)
  await page.locator('[data-act=pause]:visible').click()
  await page.click('#stationsToggle')
  await page.getByText('Contacts',{exact:true}).last().click()
  const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
  const contact=await row.innerText()
  assert.ok(contact.toLowerCase().includes(name.toLowerCase()),'Expected '+name+' in '+contact)
  await row.click()
  if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
  await page.clock.fastForward(2000)
  await page.keyboard.press('p')
  await page.selectOption('#orbit','beam')
  const samples=[]
  for(const [tag,deltaY] of [['near',0],['far',1500],['return',-Math.log(224/122)*1000]]){
    await page.evaluate(()=>{window.hullSample=null})
    if(deltaY)await page.locator('#sea').dispatchEvent('wheel',{deltaY})
    await page.mouse.move(2,2)
    await page.clock.fastForward(2200)
    const sample=await page.evaluate(()=>window.hullSample)
    console.log(JSON.stringify({id,tag,...sample}))
    await page.screenshot({path:out+'/'+id+'-'+tag+'.jpg',quality:90})
    samples.push(sample)
  }
  assert.deepEqual(errors,[])
  const [near,far,back]=samples
  for(const s of samples){
    assert.ok(s, id+" missing hull draw")
    assert.ok(Math.abs(s.length-length)<3,id+' rendered '+s.length+' m, expected '+length+' m')
    assert.equal(s.geometry,near.geometry)
    assert.equal(s.total,near.total)
    assert.equal(s.start,0)
    assert.equal(s.count%3,0)
  }
  assert.ok(near.frame<far.frame&&far.frame<back.frame)
  assert.ok(near.distance<650&&far.distance>650)
  assert.ok(Math.abs(back.distance-near.distance)<0.1)
  assert.equal(near.count,near.total)
  assert.ok(far.count>0&&far.count<near.count)
  assert.equal(back.count,near.count)
  if(process.env.DECK_TEST==='1'){
    // Force only the art input on the observed hull. Leave the journal,
    // contact, simulation and camera eligibility untouched.
    await page.evaluate(()=>{
      const u=window.drawnHull.userData
      const present=u.setDamage
      u.setDamage=(loss,marks)=>present(window.artLoss??loss,marks)
      const animate=u.animate
      u.animate=t=>animate(t,window.artPose)
    })
    const readings=[]
    for(const [tag,loss] of [['full',0],['dim',1],['off',2],['restored',0]]){
      await page.evaluate(value=>{window.artLoss=value},loss)
      await page.selectOption('#orbit','quarter')
      await page.clock.fastForward(1200)
      await page.selectOption('#orbit','beam')
      await page.clock.fastForward(1200)
      const sample=await page.evaluate(()=>{
        const group=window.drawnHull.getObjectByName('Deck lighting')
        const head=group.getObjectByName('lamp')
        const beam=head.children.find(o=>o.isMesh)
        return {shown:group.visible,level:beam.material.uniforms.lampPower.value,
          beam:beam.visible,head:head.rotation.y,pod:group.getObjectByName('pod')?.rotation.y}
      })
      console.log(JSON.stringify({id,tag,...sample}))
      assert.ok(sample.shown)
      assert.equal(sample.level,[1,.24,0][loss])
      assert.equal(sample.beam,loss!==2)
      readings.push(sample)
      await page.screenshot({path:out+'/'+id+'-'+tag+'.jpg',quality:92})
    }
    assert.deepEqual(readings[0],readings[3])
    // Replay the same paused frame with independent artist pose inputs.
    // The shipping game leaves both on their clock-driven animations.
    const poses=[]
    for(const cue of [{lampTurn:-1,turn:1},{lampTurn:1,turn:1},{lampTurn:1,turn:-1},null]){
      await page.evaluate(value=>{window.artPose=value},cue)
      await page.selectOption('#orbit','quarter')
      await page.clock.fastForward(1200)
      await page.selectOption('#orbit','beam')
      await page.clock.fastForward(1200)
      const pose=await page.evaluate(()=>{
        const group=window.drawnHull.getObjectByName('Deck lighting')
        return {head:group.getObjectByName('lamp').rotation.y,pod:group.getObjectByName('pod')?.rotation.y}
      })
      poses.push(pose)
    }
    assert.ok(poses[0].head<poses[1].head)
    assert.equal(poses[0].pod,poses[1].pod)
    assert.equal(poses[1].head,poses[2].head)
    if(readings[0].pod!==undefined)assert.ok(poses[1].pod>poses[2].pod)
    assert.equal(poses[3].head,readings[0].head)
    assert.equal(poses[3].pod,readings[0].pod)
    console.log(JSON.stringify({id,tag:'poses',poses}))
    assert.deepEqual(errors,[])
  }
  await page.close()
 }
}finally{await browser.close()}
