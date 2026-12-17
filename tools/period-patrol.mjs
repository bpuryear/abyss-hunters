import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

// Follow a scheduled contact through one second of motion, Photo and a saved patrol.
export async function patrol({model,name,region,year,transit,unit,subject:subjectPattern,
  contact,beamZoom,sternZoom,format='png',track=[]}){
  const rig=process.env.RIG==='1'
  const native=process.env.NATIVE==='1'
  const quality=process.env.QUALITY||'balanced'
  assert.ok(['balanced','high','economy'].includes(quality))
  const scale=Number(process.env.SCALE||100)
  const viewport=process.env.FHD==='1'?{width:1920,height:1080}:
    process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
  const out=process.env.OUT||'results/'+model+'-patrol'
  const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
  const hash=data=>createHash('sha256').update(data).digest('hex')
  const ship=vesselFor({region,transit},unit)
  assert.equal(ship.name,name)
  const body=await readFile(file),url='http://localhost/play'
  const report={sha256:hash(body),viewport,scale,quality,ship,shots:[],errors:[],passed:false}
  await mkdir(out,{recursive:true})
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:native?[]:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
  try{
    report.browser=browser.version()
    const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,quality})}]}
    ]}})
    p.setDefaultTimeout(45000)
    p.on('pageerror',e=>report.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    await p.addInitScript(({length,year,key})=>{
      const events=window.__THREE_DEVTOOLS__=new EventTarget()
      events.addEventListener('observe',({detail:r})=>{
        if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
        const gl=r.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
        window.renderer=gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
        const draw=r.renderBufferDirect
        r.renderBufferDirect=function(camera,scene,g,material,m){
          const stats=r.info.render
          const {frame,calls,triangles}=stats
          const result=draw.apply(this,arguments)
          if(!camera.isPerspectiveCamera)return result
          let root=m
          while(root&&root.userData.year!==year)root=root.parent
          const geo=root?.children[0]?.geometry
          if(geo&&!geo.boundingBox)geo.computeBoundingBox()
          const box=geo?.boundingBox
          if(!box||Math.abs(box.max.z-box.min.z-length)>1)return result
          if(window.hull?.frame!==frame){
            const eye=root.worldToLocal(camera.position.clone())
            const center=root.position.clone().project(camera)
            window.hull={frame,calls:0,triangles:0,eye:eye.toArray(),center:center.toArray(),
              position:root.position.toArray(),length:box.max.z-box.min.z,index:geo.index?.count,
              start:geo.drawRange.start,rig:!!root.userData[key]}
            if(root.userData[key]){
              // Hash local vertices so camera and vessel motion cannot simulate rig motion.
              const {buffer,byteOffset,length}=geo.attributes.position.array
              const words=new Uint32Array(buffer,byteOffset,length)
              function digest(start,end){
                let signature=2166136261
                for(const n of words.subarray(start,end))
                  signature=Math.imul(signature^n,16777619)
                return signature
              }
              window.hull.signature=digest(0,length)
              window.hull.parts=Object.fromEntries(root.userData[key].map(
                ({name,start,end})=>[name,digest(start*3,end*3)]))
            }
          }
          window.hull.calls+=stats.calls-calls
          window.hull.triangles+=stats.triangles-triangles
          return result
        }
      })
    },{length:ship.length,year,key:model+'Rig'})
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const use=s=>p.locator(s+':visible').press('Enter')
    const press=k=>p.keyboard.press(k)
    const tick=ms=>p.clock.fastForward(ms)
    const capture=file=>p.screenshot({path:out+'/'+file,...(format==='jpg'?{quality:94}:{})})
    async function shot(name,photo=false,ms=1200){
      await p.waitForSelector(photo?'#photoTools:visible':'#game.exterior #sea:visible')
      await p.evaluate(()=>{window.hull=null})
      await tick(ms)
      const file=name+'.'+format
      const data=await capture(file)
      const draw=await p.evaluate(()=>window.hull)
      const subject=await p.textContent(photo?'#subject':'#watch span')
      const clock=await p.textContent('#clock')
      report.shots.push({file,subject,clock,draw,sha256:hash(data)})
      console.log(name,subject,clock,draw?.eye)
      assert.match(subject,subjectPattern)
      assert.ok(draw?.triangles>0)
      assert.equal(draw.calls,1)
      if(rig){
        assert.ok(draw.rig)
        assert.equal(draw.start,0)
        if(quality==='economy'&&!photo)assert.ok(draw.triangles*3<draw.index)
        else assert.equal(draw.triangles*3,draw.index)
      }
      assert.ok(draw.center.every(x=>Math.abs(x)<1))
      assert.ok(await p.locator('#sea').evaluate(c=>!c.getContext('webgl2').isContextLost()))
      return draw
    }
    async function follow(){
      if(!await p.isVisible('#game.exterior #sea'))await press('v')
      await use('#stationsToggle')
      await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
      const row=p.locator(`#unitList [data-unit=${unit}]`)
      report.contact=await row.innerText()
      assert.match(report.contact,contact)
      await row.press('Enter')
      if(await p.isVisible('#patrolDesk'))await press('Escape')
    }
    await use('#newPatrol')
    await use('[data-act=planner]')
    await use('[data-mission=drill]')
    assert.equal(await p.inputValue('#transitHull'),'')
    await p.selectOption('#transitHull',transit)
    await use('#advancedPlan')
    await p.fill('#encounterNumber','4')
    await use('#advancedPlan')
    assert.match(await p.textContent('#planFacts'),new RegExp(String(year)))
    await use('[data-act=launchPlan]')
    await p.waitForSelector('#game.patrolShell')
    await tick(100)
    await press('Space')
    await p.waitForSelector('[data-act=pause].active')
    await follow()
    const initial=await shot('exterior')
    report.renderer=await p.evaluate(()=>window.renderer)
    if(native){
      assert.ok(report.renderer)
      assert.doesNotMatch(report.renderer,/swiftshader|llvmpipe|softpipe|software|WARP|Microsoft Basic Render|^WebKit WebGL$/i)
    }
    await press('Space')
    const moving=await shot('moving',false,1000)
    assert.notDeepEqual(moving.position,initial.position)
    await press('Space')
    await p.waitForSelector('[data-act=pause].active')
    const clock=await p.textContent('#clock')
    assert.equal(clock,'00:01')
    await press('p')
    const angle=async(name,zoom,label=name)=>{
      await p.selectOption('#orbit',name)
      await tick(1200)
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:zoom})
      return shot(label,true)
    }
    const beam=await angle('beam',beamZoom)
    async function drag(dx,dy){
      const x=viewport.width/2,y=viewport.height/2
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+dx,y+dy)
      await p.mouse.up()
    }
    await drag(0,135)
    const deck=await shot('deck',true)
    const quarter=await angle('quarter',-110)
    await drag(228,16)
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:sternZoom})
    const stern=await shot('stern',true)
    assert.ok(stern.eye[2]>70&&stern.eye[0]>55)
    assert.ok(Math.abs(beam.eye[2])<5&&beam.eye[0]<230)
    assert.ok(deck.eye[1]>60&&Math.abs(deck.eye[2])<5)
    assert.ok(quarter.eye[2]<-75&&quarter.eye[0]>75)
    if(rig){
      for(const part of track){
        assert.ok(Object.hasOwn(initial.parts,part),part)
        assert.notEqual(beam.parts[part],initial.parts[part],part)
        if(quality!=='economy')assert.notEqual(moving.parts[part],initial.parts[part],part)
      }
      assert.notEqual(beam.signature,initial.signature)
      if(quality==='economy')assert.equal(moving.signature,initial.signature)
      else assert.notEqual(moving.signature,initial.signature)
    }
    await press('Escape')
    const returned=await shot('returned')
    assert.deepEqual(returned.eye,moving.eye)
    for(const paused of [beam,deck,quarter,stern,returned]){
      assert.deepEqual(paused.position,moving.position)
      assert.equal(paused.signature,paused===returned?moving.signature:beam.signature)
    }
    await press('Home')
    await tick(1200)
    report.home=await p.textContent('#watch span')
    assert.match(report.home,/Sable/i)
    await capture('home.'+format)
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
    report.journalSha256=hash(saved)
    await p.reload()
    await use(resume)
    await p.waitForSelector('#game.patrolShell')
    assert.equal(await p.textContent('#clock'),clock)
    await follow()
    const restored=await shot('restored')
    assert.equal(restored.triangles,moving.triangles)
    assert.equal(await journal(),saved)
    report.restoredJournalSha256=hash(await journal())
    // Optional continuous 1x clip, using the ordinary exterior camera.
    if(process.env.CLIP==='1'){
      await mkdir(out+'/frames',{recursive:true})
      await press('Space')
      for(let i=1;i<=144;i++){
        await tick(Math.round(i*1000/24)-Math.round((i-1)*1000/24))
        await p.screenshot({path:out+'/frames/'+String(i).padStart(3,'0')+'.jpg',quality:95})
      }
      await press('Space')
      report.end=await p.textContent('#clock')
      assert.match(report.end,/00:0[67]/)
    }
    assert.deepEqual(report.errors,[])
    report.passed=true
  }finally{
    await browser.close()
    await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  }
}
