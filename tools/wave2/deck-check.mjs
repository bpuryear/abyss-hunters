// BUILD=dist/Abyss.html node tools/wave2/deck-check.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {pennantPin} from '../../models/naval.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/Abyss.html'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const [model,side] of [['ticonderoga',-1],['nimitz',1]]){
    const p=await browser.newPage({offline:true,viewport:{width:960,height:600}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    // Read the real eye in ship coordinates, independent of the Photo menu.
    await p.addInitScript(model=>{
      const events=window.__THREE_DEVTOOLS__=new EventTarget()
      events.addEventListener('observe',({detail:r})=>{
        if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
        const draw=r.renderBufferDirect
        r.renderBufferDirect=function(camera,scene,g,m,obj){
          if(camera.isPerspectiveCamera&&obj.parent?.userData.naval===model)
            window.eye=obj.parent.worldToLocal(camera.position.clone()).toArray()
          return draw.apply(this,arguments)
        }
      })
    },model)
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+now+60000))
    const use=s=>p.locator(s+':visible').press('Enter')
    const key=k=>p.keyboard.press(k)
    const tick=()=>p.clock.fastForward(1200)
    const angle=()=>p.inputValue('#orbit')
    const hidden=()=>p.locator('#detailAngle').evaluate(o=>o.hidden)
    const [x,y,z,size]=pennantPin({model})
    async function sample(label){
      await tick()
      assert.deepEqual(errors,[])
      const eye=await p.evaluate(()=>window.eye)
      assert.ok(eye,model+' '+label)
      const dx=eye[0]-x,dz=eye[2]-z-.45*size
      const distance=Math.hypot(dx,eye[1]-y+.2*size,dz)
      console.log(model,label,eye.map(v=>+v.toFixed(2)),distance.toFixed(2)+' m')
      return {distance,yaw:Math.atan2(dx,dz)}
    }
    await use('#newPatrol')
    await use('[data-act=planner]')
    await use('[data-mission=drill]')
    await p.selectOption('#transitHull','transit-'+model)
    await use('#advancedPlan')
    await p.fill('#encounterNumber','5')
    await use('#advancedPlan')
    await use('[data-act=launchPlan]')
    await use('[data-act=pause]')
    await tick()
    await use('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const transit=p.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.match(await transit.innerText(),new RegExp(model,'i'))
    await transit.press('Enter')
    if(await p.isVisible('#patrolDesk'))await key('Escape')
    await tick()
    await key('p')
    const subject=await p.innerText('#subject')
    assert.equal(await hidden(),false)
    await p.selectOption('#orbit','detail')
    const start=await sample('detail')
    assert.equal(Math.sign(start.yaw),side)
    assert.ok(start.distance>13&&start.distance<21)
    await use('[data-act=keepPhoto]')
    await tick()
    await key('p')
    assert.equal(await angle(),'detail')
    assert.ok(Math.abs((await sample('reopened')).distance-start.distance)<.1)
    await p.mouse.move(480,300)
    await p.mouse.down()
    await p.mouse.move(540,300)
    await p.mouse.up()
    assert.equal(await angle(),'free')
    const drag=await sample('drag')
    assert.ok(drag.yaw<start.yaw-.05)
    assert.ok(Math.abs(drag.distance-start.distance)<1)
    await p.selectOption('#orbit','detail')
    await tick()
    await p.mouse.move(480,300)
    await p.mouse.wheel(0,250)
    await p.waitForFunction(()=>document.querySelector('#orbit').value==='free',null,{polling:50})
    const zoom=await sample('wheel')
    assert.ok(zoom.distance>start.distance+1&&zoom.distance<30)
    await use('[data-act=switchBoat]')
    assert.notEqual(await p.innerText('#subject'),subject)
    for(let i=0;i<20&&await p.innerText('#subject')!==subject;i++)await use('[data-act=switchBoat]')
    assert.equal(await p.innerText('#subject'),subject)
    assert.equal(await angle(),'free')
    assert.ok((await sample('returned')).distance>60)
    await key('Escape')
    assert.ok(await p.isHidden('#photoTools'))
    assert.ok(Math.abs((await sample('escape')).distance-start.distance)<.1)
    await use('#stationsToggle')
    await p.getByRole('button',{name:'Camera',exact:true}).press('Enter')
    await use('[data-act=common]')
    if(await p.isVisible('#patrolDesk'))await key('Escape')
    await key('p')
    assert.equal(await hidden(),true)
    assert.notEqual(await angle(),'detail')
    assert.ok((await sample('matched')).distance>60)
    await p.close()
  }
}finally{await browser.close()}
