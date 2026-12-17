// BUILD=dist/Abyss.html BATTERY=1 OUT=results/iowa-patrol node tools/iowa-patrol.mjs
// DESKTOP=1 selects 1920 × 1080. SCALE=120 enables larger interface text.
// Add TWINS=1 to require the secondary battery, CLOSE=1 for two closer Photo views.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

// GUARDS=1 checks the four rotating close-in mounts and their separate elevation.
const economy=process.env.QUALITY==='economy'
const quality=economy?'economy':'balanced'
const guards=process.env.GUARDS==='1'
const twins=guards||process.env.TWINS==='1'
const scale=Number(process.env.SCALE||100)
const viewport=process.env.DESKTOP==='1'?{width:1920,height:1080}:process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/iowa-patrol'
const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const ship=vesselFor({region:2,transit:''},'P6')
assert.equal(ship.name,'Iowa')
const body=await readFile(file),url='http://localhost/play'
const report={sha256:hash(body),viewport,scale,quality,ship,shots:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,quality})}]}
  ]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(({length,twins})=>{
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
            position:root.position.toArray(),length:box.max.z-box.min.z,rifles:[]}
          // Read one vertex per barrel in hull space, independent of waves and camera motion.
          const points=root.children[0].geometry.attributes.position
          if(twins){
            const vertex=i=>[points.getX(i),points.getY(i),points.getZ(i)]
            window.hull.twins=(root.userData.secondaries??[]).map(t=>({
              pivot:t.pivot,corner:vertex(t.ranges[0][0]),
              muzzles:t.rifles.map(r=>vertex(r.ranges.at(-1)[1]-1))
            }))
          }
          if(root.userData.guards){
            const xyz=i=>[points.getX(i),points.getY(i),points.getZ(i)]
            window.hull.guards=root.userData.guards.map(t=>({
              base:xyz(t.ranges[0][0]),tip:xyz(t.rifles[0].ranges.at(-1)[1]-1)
            }))
          }
          for(const house of root.userData.battery??[]){
            for(const rifle of house.rifles){
              const i=rifle.ranges[0][1]-1
              window.hull.rifles.push([points.getX(i),points.getY(i),points.getZ(i)])
            }
          }
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },{length:ship.length,twins})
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
    const file=name+'.png'
    const data=await p.screenshot({path:out+'/'+file})
    const draw=await p.evaluate(()=>window.hull)
    const subject=await p.textContent(photo?'#subject':'#watch span')
    const clock=await p.textContent('#clock')
    report.shots.push({file,subject,clock,draw,sha256:hash(data)})
    console.log(name,subject,clock,draw?.eye)
    assert.match(subject,/Transit/i)
    assert.ok(draw?.triangles>0)
    assert.equal(draw.calls,1)
    assert.ok(draw.center.every(x=>Math.abs(x)<1))
    assert.ok(await p.locator('#sea').evaluate(c=>!c.getContext('webgl2').isContextLost()))
    return draw
  }
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await use('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const row=p.locator('#unitList [data-unit=P6]')
    report.contact=await row.innerText()
    assert.match(report.contact,/Transit\s+Iowa/i)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await use('#advancedPlan')
  await p.fill('#encounterNumber','5')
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
  const beam=await angle('beam',-390)
  const quarter=await angle('quarter',-110)
  assert.ok(Math.abs(beam.eye[2])<5&&beam.eye[0]<230)
  assert.ok(quarter.eye[2]<-100&&quarter.eye[0]>100)
  if(initial.rifles.length||process.env.BATTERY==='1'){
    assert.equal(initial.rifles.length,9)
    if(economy){
      assert.equal(moving.triangles,initial.triangles)
      assert.ok(beam.triangles>moving.triangles)
      assert.deepEqual(moving.rifles,initial.rifles)
    }else{
      initial.rifles.forEach((xyz,i)=>assert.notDeepEqual(moving.rifles[i],xyz))
      assert.deepEqual(moving.rifles,beam.rifles)
    }
    assert.deepEqual(quarter.rifles,beam.rifles)
  }
  assert.deepEqual(beam.position,quarter.position)
  if(twins){
    assert.equal(initial.twins.length,6)
    assert.equal(moving.twins.length,6)
    assert.equal(new Set(initial.twins.map(t=>t.pivot.join())).size,6)
    assert.equal(new Set(initial.twins.flatMap(t=>t.muzzles.map(v=>v.join()))).size,12)
    if(economy){
      assert.deepEqual(moving.twins,initial.twins)
      assert.notDeepEqual(beam.twins,moving.twins)
    }else initial.twins.forEach(({pivot,corner,muzzles},i)=>{
      const next=moving.twins[i]
      assert.equal(muzzles.length,2)
      assert.equal(next.muzzles.length,2)
      // Yaw alone can move both muzzles in X/Z. Require vertical travel too.
      const radius=v=>Math.hypot(v[0]-pivot[0],v[2]-pivot[2])
      assert.deepEqual(next.pivot,pivot)
      assert.ok(Math.abs(radius(corner)-radius(next.corner))<1e-5,`Housing ${i} drifted off axis`)
      assert.equal(next.corner[1],corner[1])
      assert.notDeepEqual(next.corner,corner,`Stationary housing ${i}`)
      muzzles.forEach((v,j)=>assert.notEqual(next.muzzles[j][1],v[1],`Fixed elevation ${i}/${j}`))
    })
    if(!economy)assert.deepEqual(beam.twins,moving.twins)
    assert.deepEqual(quarter.twins,beam.twins)
  }
  if(guards){
    assert.equal(initial.guards.length,4)
    if(economy){
      assert.deepEqual(moving.guards,initial.guards)
      assert.notDeepEqual(beam.guards,moving.guards)
    }else for(const [i,{base,tip}] of initial.guards.entries()){
      assert.notDeepEqual(moving.guards[i].base,base)
      assert.notEqual(moving.guards[i].tip[1],tip[1])
    }
  }
  if(process.env.CLOSE==='1'){
    const close=await angle('beam',-800,'starboard')
    assert.ok(close.eye[0]>0&&close.eye[0]<beam.eye[0]&&Math.abs(close.eye[2])<5)
    await p.mouse.move(viewport.width/2,viewport.height/2)
    await p.mouse.down()
    await p.mouse.move(viewport.width/2,viewport.height/2+70)
    await p.mouse.up()
    const high=await shot('starboard-high',true)
    assert.ok(high.eye[1]>60&&Math.abs(high.eye[2])<5)
    for(const draw of [close,high]){
      assert.deepEqual(draw.rifles,beam.rifles)
      if(twins)assert.deepEqual(draw.twins,beam.twins)
    }
  }
  await press('Escape')
  const returned=await shot('returned')
  assert.deepEqual(returned.eye,moving.eye)
  assert.deepEqual(returned.rifles,moving.rifles)
  assert.equal(returned.triangles,moving.triangles)
  if(twins)assert.deepEqual(returned.twins,moving.twins)
  if(guards)for(const shot of report.shots.slice(2))
    assert.deepEqual(shot.draw.guards,shot.draw===returned?moving.guards:beam.guards,shot.file)
  await press('Home')
  await tick(1200)
  report.home=await p.textContent('#watch span')
  assert.match(report.home,/Sable/i)
  await p.screenshot({path:out+'/home.png'})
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
  // A reload starts on the saved tick without a fractional frame.
  if(initial.rifles.length||twins){
    const ref=historical(ship,1987),data=ref.userData
    data.animateDeck(1,0,0,!economy,0)
    const p=ref.children[0].geometry.attributes.position
    const savedPose=data.battery.flatMap(t=>t.rifles.map(r=>{
      const i=r.ranges[0][1]-1
      return [p.getX(i),p.getY(i),p.getZ(i)]
    }))
    assert.deepEqual(restored.rifles,savedPose)
    if(twins){
      const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)]
      if(guards)assert.deepEqual(restored.guards,data.guards.map(t=>({
        base:vertex(t.ranges[0][0]),tip:vertex(t.rifles[0].ranges.at(-1)[1]-1)
      })))
      assert.deepEqual(restored.twins,data.secondaries.map(t=>({
        pivot:t.pivot,corner:vertex(t.ranges[0][0]),
        muzzles:t.rifles.map(r=>vertex(r.ranges.at(-1)[1]-1))
      })))
    }
  }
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
