// SMALL=1 OUT=results/quay-small BUILD=dist/Abyss.html node tools/quay-photo.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

const viewport=process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/quay-photo',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),frames:[],errors:[]}

async function inspect(seed,id){
  const {name}=vesselFor({region:2,transit:''},id)
  const p=await browser.newPage({offline:true,viewport})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(length=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,object){
        const result=draw.apply(this,arguments)
        if(object.isSkinnedMesh&&object.parent?.name==='Deck lighting'){
          const hull=object.parent.parent,box=hull.geometry.boundingBox
          if(hull.parent.userData.deckFinish&&Math.abs(box.max.z-box.min.z-length)<1){
            window.rendered={object,camera}
          }
        }
        return result
      }
    })
  },vesselFor({region:2},id).length)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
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
  assert.ok(await orbit.locator('option[value=detail]').evaluate(o=>!o.hidden&&!o.disabled))
  await p.mouse.move(1,1)
  for(const pose of ['detail','quarter']){
    await p.evaluate(()=>{window.rendered=null})
    await orbit.selectOption(pose)
    await p.clock.fastForward(1600)
    assert.equal(await orbit.inputValue(),pose)
    assert.ok(await p.isVisible('#game.photo #sea'))
    if(pose==='detail'){
      // Project every skin vertex with the active game camera. The translucent
      // light strip may leave the viewport. The solid props must be clear.
      const bounds=await p.evaluate(()=>{
        if(!window.rendered)return null
        const {object,camera}=window.rendered
        const rect=document.querySelector('#sea').getBoundingClientRect()
        const bar=document.querySelector('#photoTools').getBoundingClientRect()
        const point=object.position.clone()
        const root=object.parent.parent.parent
        const bones=object.skeleton.bones
        if(bones.map(b=>b.name).join()!=='lamp,plinth,pod,crest')return null
        const [,base,pod,crest]=bones
        const marginAtPose=()=>{
          object.updateMatrixWorld(true)
          let margin=Infinity
          for(let i=0;i<object.geometry.attributes.position.count;i++){
            object.getVertexPosition(i,point).applyMatrix4(object.matrixWorld).project(camera)
            const x=(1+point.x)*rect.width/2,y=(1-point.y)*rect.height/2
            margin=Math.min(margin,x,rect.width-x,y,bar.top-rect.top-y)
          }
          return margin
        }
        const margin=marginAtPose(),poses=new Set()
        let minimum=margin
        // Hold the game camera fixed and evaluate a complete art loop.
        // The live scene is paused at 00:00. Restore it before capture.
        for(let frame=0;frame<48;frame++){
          root.userData.animate(frame/4)
          poses.add([pod.rotation.y,crest.rotation.x].join())
          minimum=Math.min(minimum,marginAtPose())
        }
        root.userData.animate(0)
        object.updateMatrixWorld(true)
        return {triangles:object.geometry.index.count/3,margin,minimum,poses:poses.size,
          hierarchy:crest.parent===pod&&base.parent===object}
      })
      assert.ok(bounds&&bounds.hierarchy&&bounds.poses===48&&bounds.minimum>=12,name+' clearance '+JSON.stringify(bounds))
      const file=seed+'-'+id+'.jpg'
      await p.screenshot({path:out+'/'+file,quality:94})
      report.frames.push({seed,id,name,subject,file,clock,...bounds})
      console.log(file,name)
    }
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
  await inspect(4,'P5')
  await inspect(5,'P6')
  await inspect(4,'C06')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
