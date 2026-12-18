// BUILD=dist/Abyss.html OUT=results/eastern-patrol node tools/eastern-patrol.mjs
// Pass perry spruance or type42 type22 to select the US or UK pair.
// Pass ugra for the 1987 tender. Run each build with its matching register and art.
// Set BASELINE to a previous report.json to compare journals and camera poses.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import hulls from '../models/naval.json' with {type:'json'}
import {navalModel} from '../models/naval.js'
import {vesselFor} from '../regions.js'

const baseline=process.env.BASELINE&&JSON.parse(await readFile(process.env.BASELINE,'utf8'))
const viewport={width:1440,height:900}
const out=process.env.OUT||'results/eastern-patrol'
const file=pathToFileURL(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const body=await readFile(file),url='http://localhost/play'
const report={sha256:hash(body),viewport,patrols:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
report.browser=browser.version()
async function patrol(model){
  const seed=4,id='P5',transit='transit-'+model
  const ship=vesselFor({region:2,transit},id)
  const run={seed,id,ship,shots:[]}
  const tender=model==='ugra'
  const skip=tender?0:model==='perry'?1:2
  const ranges=hulls[model].batteries?.slice(skip).map(b=>b.range)??[]
  // The initial 100 ms tick survives pause. Journals restore whole seconds.
  function expectedDeck(time){
    const root=navalModel({model})
    root.userData.animateDeck(time,0,0,true,0)
    const a=root.children[0].geometry.attributes.position.array
    const bits=new Uint32Array(a.buffer,a.byteOffset,a.length)
    const digest=(start,end)=>bits.subarray(start*3,end*3).reduce((h,v)=>Math.imul(h^v,16777619),0)
    return {
      radar:hulls[model].scanners?.map(({range})=>digest(...range))??[],
      aa:ranges.map(([start,barrel,end])=>[digest(start,barrel),digest(barrel,end)])
    }
  }
  report.patrols.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({quality:'high'})}]}
  ]}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(({model,ranges,scanners})=>{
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
        if(root?.userData.naval!==model)return result
        if(window.hull?.frame!==frame){
          const eye=root.worldToLocal(camera.position.clone())
          const center=root.position.clone().project(camera)
          // Hash local vertices so a moving camera or hull cannot fake a deck change.
          let pose=0
          const a=g.attributes.position.array
          const bits=new Uint32Array(a.buffer,a.byteOffset,a.length)
          for(let i=0;i<bits.length;i++)pose=Math.imul(pose^bits[i],16777619)
          const digest=(from,to)=>{
            let h=0
            for(let i=from*3;i<to*3;i++)h=Math.imul(h^bits[i],16777619)
            return h
          }
          const matched=bits.length===3*(scanners.at(-1)?.[1]??ranges.at(-1)?.[2])
          const aa=matched?ranges.map(([start,barrel,end])=>[digest(start,barrel),digest(barrel,end)]):[]
          const radar=matched?scanners.map(([start,end])=>digest(start,end)):[]
          window.hull={frame,pose,aa,radar,calls:0,triangles:0,eye:eye.toArray(),center:center.toArray(),
            position:root.position.toArray(),full:g.index.count/3}
        }
        window.hull.calls+=stats.calls-calls
        window.hull.triangles+=stats.triangles-triangles
        return result
      }
    })
  },{model,scanners:hulls[model].scanners?.map(s=>s.range)??[],
     ranges})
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
    const file=model+'-'+name+'.jpg'
    const data=await p.screenshot({quality:82,path:out+'/'+file})
    const draw=await p.evaluate(()=>window.hull)
    const subject=await p.textContent(photo?'#subject':'#watch span')
    const clock=await p.textContent('#clock')
    run.shots.push({file,subject,clock,draw,sha256:hash(data)})
    console.log(name,subject,clock,draw?.eye)
    assert.ok(subject.includes(ship.name),subject)
    assert.ok(draw?.triangles>0)
    assert.equal(draw.calls,1)
    if(name==='economy')assert.ok(draw.triangles<draw.full,file)
    else assert.equal(draw.triangles,draw.full,file)
    assert.ok(draw.center.every(x=>Math.abs(x)<1))
    assert.ok(await p.locator('#sea').evaluate(c=>!c.getContext('webgl2').isContextLost()))
    return draw
  }
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await use('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const row=p.locator('#unitList [data-unit='+id+']')
    run.contact=await row.innerText()
    assert.ok(run.contact.includes(ship.name),run.contact)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.selectOption('#transitHull',transit)
  await use('#advancedPlan')
  await p.fill('#encounterNumber',String(seed))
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
  run.renderer=await p.locator('#sea').evaluate(c=>{
    const gl=c.getContext('webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):null
  })
  assert.notDeepEqual(moving.position,initial.position)
  if(baseline)assert.notEqual(initial.pose,moving.pose)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  const clock=await p.textContent('#clock')
  assert.equal(clock,'00:01')
  await press('p')
  const angle=async(name,zoom)=>{
    await p.selectOption('#orbit',name)
    await tick(1200)
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:zoom})
    return shot(name,true)
  }
  const beam=await angle('beam',tender?-295:-490)
  const quarter=await angle('quarter',tender?-330:-2000)
  assert.ok(Math.abs(beam.eye[2])<8&&beam.eye[0]>50)
  assert.ok(quarter.eye[2]<-35&&quarter.eye[0]>35)
  await press('Escape')
  const returned=await shot('returned')
  assert.ok(returned.eye.every((v,i)=>Math.abs(v-moving.eye[i])<.01))
  for(const paused of [beam,quarter,returned])assert.deepEqual(paused.position,moving.position)
  await press('Home')
  await tick(1200)
  run.home=await p.textContent('#watch span')
  assert.match(run.home,/Sable/i)
  await p.screenshot({quality:82,path:out+'/'+model+'-home.jpg'})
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
  const {state}=decodeBattle(saved)
  assert.equal(state.time,1)
  run.speed=state.contacts.find(c=>c.id===id).speed
  run.journalSha256=hash(saved)
  assert.equal(state.battle.c.transit,transit)
  assert.equal(state.battle.c.region,2)
  let restored
  for(const quality of ['high','economy']){
    await p.evaluate(quality=>localStorage.setItem('options',JSON.stringify({quality})),quality)
    await p.reload()
    await use(resume)
    await p.waitForSelector('#game.patrolShell')
    assert.equal(await p.textContent('#clock'),clock)
    await follow()
    const draw=await shot(quality==='high'?'restored':'economy')
    if(quality==='high')restored=draw
    else{
      assert.deepEqual(draw.position,restored.position)
      assert.deepEqual(draw.eye,restored.eye)
      if(baseline){
        assert.notEqual(draw.pose,restored.pose)
        const parked=expectedDeck(0)
        assert.deepEqual(draw.radar,parked.radar)
        if(tender)assert.deepEqual(draw.aa,parked.aa)
      }
    }
    assert.equal(await journal(),saved)
  }
  if(baseline){
    assert.ok(baseline.passed)
    assert.deepEqual(baseline.viewport,viewport)
    const previous=baseline.patrols.find(v=>v.ship.model===model)
    assert.equal(run.journalSha256,previous.journalSha256)
    const poses=v=>v.shots.filter(s=>!s.file.endsWith('-gallery.jpg')).map(({clock,subject,draw})=>[clock,subject,draw.position,draw.eye,draw.center,draw.calls])
    if(tender){
      assert.equal(ship.length,144.8)
      assert.equal(previous.ship.length,188.6)
      assert.equal(new Set(previous.shots.map(s=>s.draw.pose)).size,1)
      // transitOrbit scales with length for both tenders. floatPose also
      // changes heave and tilt, so compare track exactly and framing in hull lengths.
      const track=v=>poses(v).map(([clock,subject,[x,,z],,,calls])=>[clock,subject,x,z,calls])
      assert.deepEqual(track(run),track(previous))
      for(const [i,{draw,file}] of run.shots.entries()){
        const old=previous.shots[i].draw
        assert.ok(Math.abs(draw.position[1]-old.position[1])<1,file)
        assert.ok(draw.eye.every((v,j)=>Math.abs(v/ship.length-old.eye[j]/previous.ship.length)<.05),file)
      }
    }else assert.deepEqual(poses(run),poses(previous))
  }
  // Revisit High separately. At four seconds all AA groups should
  // have changed in local space relative to the opening frame.
  if(baseline){
    await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({quality:'high'})))
    await p.reload()
    await use(resume)
    await p.waitForSelector('#game.patrolShell')
    await follow()
    await press('Space')
    for(let i=0;i<3;i++)await tick(1000)
    assert.equal(await p.textContent('#clock'),'00:04')
    await press('Space')
    await p.waitForSelector('[data-act=pause].active')
    await press('p')
    await p.selectOption('#orbit','beam')
    await tick(1200)
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:-2000})
    const atFour=await shot('gallery',true)
    assert.equal(atFour.aa.length,({perry:1,spruance:2,type42:2,type22:2})[model]??4)
    assert.equal(atFour.aa.length,initial.aa.length)
    const count=hulls[model].scanners?.length??0
    if(tender)assert.equal(count,1)
    if(count){
      for(const frame of [initial,moving,beam,quarter,returned,restored,atFour])assert.equal(frame.radar.length,count)
      for(const [f,time] of [[initial,.1],[moving,1.1],[restored,1],[atFour,4]]){
        const expected=expectedDeck(time)
        assert.deepEqual(f.radar,expected.radar)
        if(tender)assert.deepEqual(f.aa,expected.aa)
      }
      for(const paused of [beam,quarter,returned]){
        assert.deepEqual(paused.radar,moving.radar)
        if(tender)assert.deepEqual(paused.aa,moving.aa)
      }
      for(let i=0;i<count;i++)assert.equal(new Set([initial,moving,atFour].map(f=>f.radar[i])).size,3)
    }
    for(const [i,h] of atFour.aa.flat().entries())assert.notEqual(h,initial.aa.flat()[i])
  }
  await p.close()
}
try{
  const models=process.argv.length>2?process.argv.slice(2):['udaloy','sovremenny']
  for(const model of models)await patrol(model)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
