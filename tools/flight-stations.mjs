// BUILD=dist/Abyss.html OUT=results/flight-stations node tools/flight-stations.mjs
// BASE=old.html adds an unmodified quiet control. QUALITY=economy or high restricts runs.
// QUIET=1 checks a stock HTML without the new hooks. No game sources are rebuilt.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

const ship=vesselFor({region:2,transit:''},'P5')
assert.equal(ship.name,'Invincible')
const hash=data=>createHash('sha256').update(data).digest('hex')
const out=process.env.OUT||'results/flight-stations',url='http://localhost/play'
const viewport={width:1440,height:900}
const report={viewport,ship,runs:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})

// Measure submitted aircraft faces, including the indexed hull while a station is vacant.
function observe(length){
  const events=window.__THREE_DEVTOOLS__=new EventTarget()
  events.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
    const draw=r.renderBufferDirect
    r.renderBufferDirect=function(camera,scene,g,material,m){
      const stats=r.info.render,{frame,calls,triangles}=stats
      const result=draw.apply(this,arguments)
      if(!camera.isPerspectiveCamera)return result
      let root=m
      while(root&&root.userData.year!==1987)root=root.parent
      const box=root?.children[0]?.geometry?.boundingBox
      if(!box||Math.abs(box.max.z-box.min.z-length)>1)return result
      window.carrier=root
      if(window.sample?.frame!==frame){
        window.sample={frame,width:r.domElement.width,calls:0,hull:0,piece:0,parked:{},contacts:{},
          eye:root.worldToLocal(camera.position.clone()).toArray(),position:root.position.toArray(),
          station:root.localToWorld(root.position.clone().set(8.7,17,43)).project(camera).toArray()}
      }
      const s=window.sample,n=stats.triangles-triangles
      s.calls+=stats.calls-calls
      if(m===root.children[0]){
        s.hull+=n
        for(const {name,ranges,contacts=[]} of root.userData.craft){
          let faces=0,marks=0
          for(let j=g.drawRange.start;j<g.drawRange.start+3*n;j+=3){
            const i=g.index?g.index.getX(j):j
            if(ranges.some(([start,end])=>i>=start&&i<end))faces++
            if(contacts.some(([start,end])=>i>=start&&i<end))marks++
          }
          s.parked[name]=faces
          s.contacts[name]=marks
        }
      }else if(m===window.rescue){
        s.piece+=n
        s.pivot=m.position.toArray()
        const points=g.attributes.position.array
        let fingerprint=0
        for(let i=0;i<n*9;i++)fingerprint+=points[i]*(i%71+1)
        s.pose=fingerprint
      }
      return result
    }
  })
}

async function patrol(body,quality,mode){
  const run={quality,mode,sha256:hash(body),shots:[],errors:[]}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({quality,scale:100})}]}
  ]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>run.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')run.errors.push(m.text())})
  await p.addInitScript(observe,ship.length)
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter')
  const press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  const wheel=deltaY=>p.locator('#sea').dispatchEvent('wheel',{deltaY})
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await use('#contactToggle')
    const row=p.locator('#unitList [data-unit=P5]')
    run.contact=await row.innerText()
    assert.match(run.contact,/Transit/i)
    assert.match(run.contact,/Invincible/i)
    assert.match(run.contact,/Observation only/i)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  async function shot(name,close=false){
    // Invalidate the frozen orbit through ordinary input and settle on its near stop.
    // Photo would silently upgrade Economy to full detail.
    if(close){
      await wheel(150)
      await tick(500)
      await wheel(-1000)
    }
    await p.evaluate(()=>{window.sample=null})
    await tick(3200)
    const file=[quality,mode,name].join('-')+'.png'
    const png=await p.screenshot({path:out+'/'+file})
    const d=await p.evaluate(()=>window.sample)
    const subject=await p.textContent('#watch span'),clock=await p.textContent('#clock')
    run.shots.push({file,subject,clock,draw:d,sha256:hash(png)})
    console.log(file,subject,clock,d?.calls,d?.parked,d?.piece)
    assert.match(subject,/Transit/i)
    assert.equal(clock,'00:01')
    assert.ok(d?.hull>0)
    assert.ok(d.station.every(v=>Math.abs(v)<1))
    const y=(1-d.station[1])*viewport.height/2
    assert.ok(y>200&&y<720)
    assert.equal(d.width<=481,quality==='economy')
    assert.equal(d.calls,d.piece?2:1)
    return d
  }
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  assert.match(await p.textContent('#planFacts'),/1987/)
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  await follow()
  await tick(2400)
  await press('Space')
  await tick(1000)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  // The paused frame may already be cached. Nudge the wheel before sampling.
  await wheel(-1)
  const normal=await shot('normal')
  assert.equal(normal.calls,1)
  assert.ok(normal.parked.Rescue>0&&normal.parked.Tractor>0&&normal.parked.Harrier>0)
  await p.mouse.move(720,410)
  await p.mouse.down()
  await p.mouse.move(859,503)
  await p.mouse.up()
  const close=await shot('close',true)
  assert.ok(close.eye[1]>50)
  assert.deepEqual(close.parked,normal.parked)
  assert.deepEqual(close.contacts,normal.contacts)
  assert.deepEqual(close.position,normal.position)
  if(mode==='staged'){
    // External art direction only. No access to encounter state or host events.
    const stage=async(name,open,phase,height)=>{
      await p.evaluate(({name,open,phase,height,near})=>{
        const root=window.carrier
        const m=window.rescue??=root.userData.deckPiece('Rescue')
        root.userData.setParked('Rescue',name==='returned')
        if(open==null)m.removeFromParent()
        else{
          m.userData.detail(near)
          m.userData.poseRotors(open,phase)
          m.position.y=14.6+height
          if(!m.parent)root.add(m)
        }
      },{name,open,phase,height,near:quality==='high'})
      const d=await shot(name,true)
      assert.deepEqual(d.eye,close.eye)
      assert.deepEqual(d.position,close.position)
      const returned=name==='returned'
      assert.deepEqual(d.parked,returned?close.parked:{...close.parked,Rescue:0})
      assert.deepEqual(d.contacts,returned?close.contacts:{...close.contacts,Rescue:0})
      assert.equal(d.hull,close.hull-(returned?0:close.parked.Rescue+close.contacts.Rescue))
      assert.equal(d.piece,open==null?0:close.parked.Rescue)
      if(open!=null)assert.deepEqual(d.pivot,[8.7,14.6+height,43])
      return d
    }
    const interrupted=await stage('interrupted',.5,0,0)
    const open=await stage('open',1,0,0)
    const lift=await stage('lift',1,.63,20)
    assert.notEqual(open.pose,interrupted.pose)
    assert.notEqual(open.pose,lift.pose)
    const parkedImage=run.shots.find(s=>s.file.endsWith('-close.png')).sha256
    await stage('empty')
    assert.notEqual(run.shots.at(-1).sha256,parkedImage)
    await stage('returned')
    assert.equal(run.shots.at(-1).sha256,parkedImage)
  }
  await press('Home')
  await tick(2400)
  run.home=await p.textContent('#watch span')
  assert.match(run.home,/Sable/i)
  await p.screenshot({path:out+'/'+quality+'-'+mode+'-home.png'})
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  await press('Escape')
  await use('[data-act=quit]')
  await use('[data-act=leaveBattle]')
  const resume='[data-act=continueBattle]'
  await p.waitForSelector(resume+':visible')
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const saved=await journal()
  run.journalSha256=hash(saved)
  run.inputs=JSON.parse(saved)[3]
  assert.deepEqual(run.inputs,[[0,'offshore',0],[0,'select','P5']])
  await p.reload()
  await use(resume)
  await p.waitForSelector('#game.patrolShell')
  await follow()
  const restored=await shot('restored')
  assert.equal(restored.hull,normal.hull)
  assert.deepEqual(restored.parked,normal.parked)
  assert.deepEqual(restored.contacts,normal.contacts)
  assert.equal(await journal(),saved)
  assert.deepEqual(run.errors,[])
  await p.close()
  return saved
}

try{
  report.browser=browser.version()
  const body=await readFile(process.env.BUILD||'dist/Abyss.html')
  const base=process.env.BASE&&await readFile(process.env.BASE)
  for(const quality of process.env.QUALITY?[process.env.QUALITY]:['high','economy']){
    assert.ok(['high','economy'].includes(quality))
    const saved=await patrol(body,quality,'quiet')
    if(base){
      // Art and attribution of contact marks can change between builds.
      // Record image and draw differences while matching the patrol and camera.
      const quiet=report.runs.at(-1)
      assert.equal(await patrol(base,quality,'baseline'),saved)
      const baseline=report.runs.at(-1)
      assert.equal(baseline.contact,quiet.contact)
      quiet.comparison=quiet.shots.map(({file,sha256,draw,subject},i)=>{
        const prior=baseline.shots[i]
        assert.equal(prior.subject,subject)
        for(const key of ['eye','position','station','width'])assert.deepEqual(draw[key],prior.draw[key])
        return {file,baseline:prior.file,identical:sha256===prior.sha256,
          triangleDelta:draw.hull-prior.draw.hull,callDelta:draw.calls-prior.draw.calls}
      })
    }
    if(process.env.QUIET!=='1')assert.equal(await patrol(body,quality,'staged'),saved)
  }
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
