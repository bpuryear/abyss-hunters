// SMALL=1 OUT=results/atlantic-small BUILD=dist/Abyss.html node tools/atlantic-return.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

// Optional roster IDs keep a focused art iteration short.
const targets=[[1,'C04','Victor III'],[53,'P9','Oberon'],[1,'C05','Boris Chilikin'],[1,'P7','Fort Grange']]
const ids=process.argv.slice(2)
for(const id of ids)assert.ok(targets.some(row=>row[1]===id),'Unknown roster entry '+id)
const viewport=process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/atlantic-return',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),frames:[],errors:[]}

async function inspect(seed,id,name){
  const ship=vesselFor({region:2,transit:''},id)
  assert.equal(ship.name,name)
  const p=await browser.newPage({offline:true,viewport})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(length=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,object){
        const result=draw.apply(this,arguments)
        const root=object.parent
        if(root?.userData.year!==1987||root.children[0]!==object||root.userData.naval)return result
        const box=g.boundingBox
        if(!box||Math.abs(box.max.z-box.min.z-length)>1)return result
        const {start,count}=g.drawRange
        window.drawn={geometry:g.id,start,triangles:Math.min(count,g.attributes.position.count)/3,
          distance:root.position.distanceTo(camera.position),lod:!!root.userData.setHullDetail,
          lamp:!!root.getObjectByName('Deck lighting')?.visible}
        return result
      }
    })
  },ship.length)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const key=k=>p.keyboard.press(k)
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+30000))
  await enter('#newPatrol')
  await enter('[data-act=planner]')
  await enter('[data-mission=drill]')
  await p.selectOption('#transitHull','')
  await enter('#advancedPlan')
  await p.fill('#encounterNumber',String(seed))
  await enter('#advancedPlan')
  assert.match(await p.textContent('#planFacts'),/1987/)
  await enter('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await p.clock.fastForward(100)
  await key('Space')
  await p.waitForSelector('[data-act=pause].active')
  const clock=await p.textContent('#clock')
  if(!await p.isVisible('#game.exterior #sea'))await key('v')
  await enter('#stationsToggle')
  await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  const row=p.locator('#unitList [data-unit='+id+']')
  assert.ok((await row.innerText()).includes(name))
  const subject=(await row.locator(':scope > :first-child').textContent()).replace(/^◆ /,'').split(' · ').at(-1)
  await row.press('Enter')
  if(await p.isVisible('#patrolDesk'))await key('Escape')
  await p.clock.fastForward(1200)
  await key('p')
  const orbit=p.locator('#photoTools #orbit')
  await orbit.waitFor()
  assert.equal(await p.textContent('#subject'),subject)
  const poses=['quarter','beam']
  if(process.env.DETAIL==='1'){
    assert.ok(await orbit.locator('option[value=detail]').evaluate(o=>!o.hidden&&!o.disabled))
    poses.push('detail')
  }
  await p.mouse.move(1,1)
  for(const pose of poses){
    await p.evaluate(()=>{window.drawn=null})
    await orbit.selectOption(pose)
    await p.clock.fastForward(1600)
    assert.equal(await orbit.inputValue(),pose)
    assert.ok(await p.isVisible('#game.photo #sea'))
    assert.equal(await p.textContent('#subject'),subject)
    const file=seed+'-'+id+'-'+pose+'.jpg'
    await p.screenshot({path:out+'/'+file,quality:92})
    const draw=await p.evaluate(()=>window.drawn)
    assert.ok(draw,name+' missing exterior')
    assert.equal(draw.lod,ship.kind==='sub')
    assert.equal(draw.lamp,ship.kind==='ship')
    if(pose==='detail')assert.ok(draw.distance<report.frames.at(-1).draw.distance*.4,name+' detail framing')
    const shot={seed,id,name,subject,pose,file,clock,draw}
    report.frames.push(shot)
    if(process.env.DETAIL==='1'&&viewport.width===960&&pose==='beam'&&draw.lod){
      // At this aspect ratio both submarines cross the 2.5 px/m threshold.
      for(const [tag,deltaY] of [['far',1200],['back',-Math.log(224/122)*1000]]){
        await p.evaluate(()=>{window.drawn=null})
        await p.locator('#sea').dispatchEvent('wheel',{deltaY})
        await p.clock.fastForward(1600)
        const sample=await p.evaluate(()=>window.drawn)
        assert.equal(sample.geometry,draw.geometry)
        shot[tag]=sample
        if(tag==='far'){
          shot.farFile=seed+'-'+id+'-far.jpg'
          await p.screenshot({path:out+'/'+shot.farFile,quality:95})
        }
      }
      assert.ok(shot.far.start>0&&shot.far.triangles<draw.triangles)
      assert.equal(shot.back.start,0)
      assert.equal(shot.back.triangles,draw.triangles)
    }
    console.log(file,name)
  }
  await key('Escape')
  await p.waitForSelector('#game.exterior:not(.photo) #sea')
  await key('Home')
  await key('p')
  await orbit.waitFor()
  assert.equal(await p.textContent('#subject'),'Sable')
  assert.ok(await orbit.locator('option[value=detail]').evaluate(o=>o.hidden))
  await key('Escape')
  await p.waitForSelector('[data-act=pause].active')
  assert.equal(await p.textContent('#clock'),clock)
  await p.close()
}
try{
  for(const target of targets)if(!ids.length||ids.includes(target[1]))await inspect(...target)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
