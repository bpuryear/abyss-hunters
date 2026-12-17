// BUILD=dist/Abyss.html RIG=1 OUT=results/krivak-patrol node tools/krivak-patrol.mjs
// SCALE=120 selects larger UI. FHD=1 uses 1920×1080. CLIP=1 records six seconds after restore.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const rig=process.env.RIG==='1'
const scale=Number(process.env.SCALE||100)
const viewport=process.env.FHD==='1'?{width:1920,height:1080}:
  process.env.SMALL==='1'?{width:960,height:600}:{width:1440,height:900}
const out=process.env.OUT||'results/krivak-patrol'
const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const ship=vesselFor({region:2,transit:''},'C06')
assert.equal(ship.name,'Krivak I')
const body=await readFile(file),url='http://localhost/play'
const report={sha256:hash(body),viewport,scale,ship,shots:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(length=>{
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
            position:root.position.toArray(),length:box.max.z-box.min.z,parts:[]}
          // Choose the same local vertices across motion, camera changes and reload.
          const points=root.children[0].geometry.attributes.position
          const xyz=i=>[points.getX(i),points.getY(i),points.getZ(i)]
          const {battery=[],screen}=root.userData
          const sample=(name,{pivot,ranges},pitch=false)=>{
            const ids=window.sampleIds??={}
            if(!(name in ids)){
              let max=-1
              for(const [start,end] of ranges){
                for(let i=start;i<end;i++){
                  const [x,y,z]=xyz(i)
                  const radius=Math.hypot(x-pivot[0],pitch?y-pivot[1]:0,z-pivot[2])
                  if(radius>max){
                    max=radius
                    ids[name]=i
                  }
                }
              }
            }
            const i=ids[name]
            window.hull.parts.push({name,i,pivot,xyz:xyz(i)})
          }
          battery.forEach((mount,j)=>{
            sample('mount'+j,mount)
            mount.rifles.forEach((rifle,k)=>sample('rifle'+j+k,rifle,true))
          })
          if(screen)sample('screen',screen)
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },ship.length)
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
    assert.match(subject,/Tern/i)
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
    const row=p.locator('#unitList [data-unit=C06]')
    report.contact=await row.innerText()
    assert.match(report.contact,/Tern\s+Krivak I/i)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await use('#advancedPlan')
  await p.fill('#encounterNumber','4')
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
  const beam=await angle('beam',-490)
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
  await p.locator('#sea').dispatchEvent('wheel',{deltaY:-240})
  const stern=await shot('stern',true)
  assert.ok(stern.eye[2]>70&&stern.eye[0]>55)
  assert.ok(Math.abs(beam.eye[2])<5&&beam.eye[0]<230)
  assert.ok(deck.eye[1]>60&&Math.abs(deck.eye[2])<5)
  assert.ok(quarter.eye[2]<-75&&quarter.eye[0]>75)
  if(rig){
    const names=['mount0','rifle00','rifle01','mount1','rifle10','rifle11','screen']
    assert.deepEqual(initial.parts.map(part=>part.name),names,'missing Krivak rig')
    initial.parts.forEach(({name,i,pivot,xyz},j)=>{
      const next=moving.parts[j]
      assert.equal(next.name,name)
      assert.equal(next.i,i)
      if(name.startsWith('rifle')){
        // Yaw cannot change muzzle height. Check each barrel's elevation separately.
        assert.ok(Math.abs(next.xyz[1]-xyz[1])>1e-5,name+' pitch inactive')
      }else{
        const [x,,z]=pivot
        const cross=(xyz[0]-x)*(next.xyz[2]-z)-(xyz[2]-z)*(next.xyz[0]-x)
        assert.ok(Math.abs(cross)>1e-5,name+' yaw inactive')
      }
    })
  }
  await press('Escape')
  const returned=await shot('returned')
  assert.deepEqual(returned.eye,moving.eye)
  for(const paused of [beam,deck,quarter,stern,returned]){
    assert.deepEqual(paused.position,moving.position)
    assert.deepEqual(paused.parts,moving.parts)
  }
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
  if(rig){
    const ref=historical(ship,1987)
    ref.userData.animateDeck(1,0,0,true,0)
    const points=ref.children[0].geometry.attributes.position
    assert.equal(restored.parts.length,7)
    for(const {i,xyz} of restored.parts){
      assert.deepEqual(xyz,[points.getX(i),points.getY(i),points.getZ(i)])
    }
  }
  assert.equal(await journal(),saved)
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
