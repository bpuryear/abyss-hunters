// OUT=results/weapon-camera node tools/weapon-camera.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {anchors,checkAnchors} from './event-anchors.mjs'
import {chromium} from 'playwright-core'

// ROUND_ART=1 also inspect submitted meshes and capture close flight views.
const hud=process.argv.includes('--hud')
const baseline=process.argv.includes('--baseline')
const roundArt=process.env.ROUND_ART==='1'
const torpedo=['Torpedo Shell','Torpedo Rotor'],vertical=['Vertical Shell','Vertical Port','Vertical Starboard']
const out=process.env.OUT||'results/weapon-camera',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})

async function play(browser,kind,prep,flight,width,height,scale){
  const run={kind,width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  if(roundArt)await p.addInitScript(names=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const result=draw.apply(this,arguments)
        if(!camera.isPerspectiveCamera)return result
        // Reset on every sea frame, including frames without a projectile.
        const frame=r.info.render.frame
        if(window.roundDraw?.frame!==frame)window.roundDraw={frame,parts:{}}
        if(m.isMesh&&names.includes(m.name)){
          const center=m.position.clone().setFromMatrixPosition(m.matrixWorld)
          window.roundDraw.parts[m.name]={world:m.matrixWorld.toArray(),local:m.matrix.toArray(),
            angles:m.rotation.toArray().slice(0,3),ndc:center.project(camera).toArray()}
        }
        return result
      }
    })
  },[...torpedo,...vertical])
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const use=s=>p.locator(s+':visible').press('Enter')
  const press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  const desk=p.locator('#patrolDesk:visible')
  const paused=()=>p.locator('[data-act=pause].active').isVisible()
  const fire='#weaponDrawer [data-act=fire]',track='[data-act=trackWeapon]'
  const shot=name=>p.screenshot({path:out+'/'+kind+'-'+name+'.jpg',quality:90})
  const launched=12+prep,weapon=kind==='Vls'?'VLS':'Torpedo'
  async function inspect(name,elapsed){
    const draw=await p.evaluate(()=>window.roundDraw)
    assert.ok(draw,name+' missing sea draw')
    run[name].draw=draw
    const parts=kind==='Vls'?vertical:torpedo
    assert.deepEqual(Object.keys(draw.parts).sort(),elapsed>=flight?[]:[...parts].sort(),name+' round meshes')
    if(elapsed>=flight){
      assert.ok(draw.frame>run.approach.draw.frame,'Impact needs a fresh sea frame')
      return
    }
    assert.ok(draw.parts[parts[0]].ndc.every(v=>Math.abs(v)<1),name+' shell outside chase view')
    if(kind==='Single'){
      const angle=draw.parts['Torpedo Rotor'].angles[2]
      assert.ok(Math.cos(angle+Math.PI*elapsed)>.99999,name+' rotor phase')
    }else{
      const sweep=wing=>draw.parts[wing].angles[1]
      assert.ok(Math.abs(sweep('Vertical Port')+sweep('Vertical Starboard'))<1e-6,name+' wing symmetry')
      for(const wing of vertical.slice(1)){
        const degrees=Math.abs(sweep(wing))*180/Math.PI
        if(name==='hero')assert.ok(degrees>20&&degrees<40,wing+' must be opening')
        else assert.ok(Math.abs(degrees-(elapsed<=1?58:0))<.01,name+' '+wing+' sweep')
      }
    }
  }
  function samePose(a,b,space){
    for(const [part,mesh] of Object.entries(run[a].draw.parts)){
      const other=run[b].draw.parts[part]
      assert.ok(mesh[space].every((v,i)=>Math.abs(v-other[space][i])<1e-6),part+' changed from '+a+' to '+b)
    }
  }
  async function contacts(){
    if(await desk.isVisible())return
    await use('#stationsToggle')
    await desk.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  }
  const drawer=p.locator('#weaponDrawer:visible')
  async function weapons(){
    if(!await drawer.isVisible())await use('#ownWeapons')
    assert.ok(await drawer.locator('#tubePanel').isVisible())
  }
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await paused())await use('[data-act=pause]')
      await tick(1000)
    }
    if(!await paused())await use('[data-act=pause]')
  }
  // Exercise compressed playback and tolerate automatic slowdown near an event.
  async function flyTo(elapsed){
    const seconds=async()=>Number((await p.innerText('#clock')).split(':')[1])
    const end=launched+elapsed
    while(await seconds()<end){
      const before=await seconds()
      const rate=Number(await p.locator('[data-rate].active').getAttribute('data-rate'))
      if(await paused())await use('[data-act=pause]')
      await tick(Math.min(1000,(end-before)*1000/rate))
      const after=await seconds()
      if(roundArt&&after>before+1)run.compressedRate=rate
      assert.ok(after>before,'Flight clock stopped')
    }
    if(!await paused())await use('[data-act=pause]')
  }
  async function sample(name,elapsed,exterior){
    await p.waitForSelector(exterior?'#game.exterior #sea:visible':'#game:not(.exterior) #map:visible')
    await tick(100)
    const state=run[name]={clock:await p.innerText('#clock')}
    if(!exterior)state.task=await p.innerText('#patrolTaskNow')
    if(exterior)state.watch=await p.innerText('#watch')
    state.weapon=await p.innerText('#wakeTitle')
    state.plan=await p.innerText('#wakePlan')
    if(!exterior)state.trackPixels=await p.locator('#map').evaluate((c,rgb)=>{
        const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        let count=0
        for(let i=0;i<pixels.length;i+=4)
          if(pixels[i]===rgb[0]&&pixels[i+1]===rgb[1]&&pixels[i+2]===rgb[2])count++
        return count
      },kind==='Vls'?[255,177,107]:[116,231,255])
    console.log(kind,name,state)
    if(exterior&&hud){
      state.hud=await anchors(p)
      if(!baseline)checkAnchors(run.start,state.hud,name)
    }
    await shot(name)
    assert.ok(await paused())
    assert.equal(state.clock,'00:'+String(launched+elapsed).padStart(2,'0'))
    assert.ok(!await desk.isVisible())
    if(!exterior){
      const blocked=await p.locator('#wakeRun').evaluate(el=>{
        const bar=el.getBoundingClientRect()
        return ['#patrolTaskNow','.timer','#clock'].filter(selector=>{
          const rect=document.querySelector(selector).getBoundingClientRect()
          return rect.width&&rect.height&&bar.left<rect.right&&rect.left<bar.right&&bar.top<rect.bottom&&rect.top<bar.bottom
        })
      })
      assert.deepEqual(blocked,[],'Weapon bar covers chart controls')
    }
    assert.equal(state.weapon,weapon+' · Kelda')
    if(elapsed>=flight)assert.match(state.plan,/Impact · Damaged/)
    else assert.equal(state.plan,'00:'+String(flight-elapsed).padStart(2,'0')+' to report')
    if(!exterior)assert.ok(state.trackPixels>20,'Missing weapon trail')
    else if(name!=='home')assert.ok(state.watch.includes((elapsed>=flight?'Impact':weapon)+' camera'))
    if(roundArt&&exterior&&name!=='home')await inspect(name,elapsed)
    return state
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#newCareer')
    await p.fill('#captainName','Reid')
    await use('#choosePatrol')
    await use('[data-war=raider]')
    await use('#sailWar')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(100)
    await contacts()
    await desk.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
    await advance(12)
    await contacts()
    await desk.locator('#unitList button:visible').filter({hasText:/Kelda/i}).press('Enter')
    assert.match(await desk.innerText(),/Sonar · Kelda reported/i)
    await weapons()
    await use('[data-act=prepare'+kind+']')
    assert.match(await p.innerText(fire),new RegExp('Preparing · '+prep+' s'))
    await advance(prep)
    await weapons()
    assert.match(await p.innerText(fire),/Launch · Kelda/i)
    await use(fire)
    run.orders=await drawer.innerText()
    assert.match(await p.innerText(fire),new RegExp('Kelda · 00:'+flight))
    await use('#ownWeapons')
    if(hud){
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
      await tick(100)
      await press('Home')
      await press('c')
      assert.ok(await p.isHidden('#combatDesk'))
      run.start=await anchors(p)
      await shot('start')
    }
    await use(track)
    await p.waitForSelector('#game.exterior #sea:visible')
    await advance(1)
    await sample('launch',1,true)
    if(hud&&baseline)return
    if(roundArt){
      if(kind==='Vls'){
        // Reid starts at 38 m, giving a breach at about 1.36 s.
        await use('[data-act=pause]')
        await tick(400)
        await use('[data-act=pause]')
        await sample('breach',1,true)
        await use('[data-act=pause]')
        await tick(600)
        await use('[data-act=pause]')
      }else await advance(1)
      await sample('hero',2,true)
      await advance(3)
      await sample('beforeSave',5,true)
      // A settled frozen view is cached. Resize to require a fresh draw.
      await p.setViewportSize({width:width-2,height})
      await tick(1000)
      await p.setViewportSize({width,height})
      await sample('held',5,true)
      assert.ok(run.held.draw.frame>run.beforeSave.draw.frame)
      samePose('beforeSave','held','world')
    }
    await press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    if(!roundArt)await advance(4)
    if(await desk.isVisible())await use('#deskClose')
    const chart=await sample('chart',5,false)
    const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(JSON.parse(saved).journal[0].mission,'raider')
    await p.reload()
    await use('#continueCareer')
    assert.deepEqual(await sample('resumed',5,false),chart)
    assert.equal(await journal(),saved)
    await weapons()
    assert.match(await p.innerText(fire),new RegExp('Kelda · 00:'+(flight-5)))
    await shot('controls')
    await use('#ownWeapons')
    await use(track)
    if(hud)run.reloaded=await anchors(p)
    await sample('chase',5,true)
    // Reload discards ship interpolation history. Compare the articulated
    // model in its own frame, independent of the moving ship and target.
    if(roundArt)samePose('beforeSave','chase','local')
    assert.ok(await p.locator('#sea').evaluate(c=>!!c.getContext('webgl2')&&!c.getContext('webgl2').isContextLost()))
    await press('Home')
    assert.match((await sample('home',5,true)).watch,/Your boat · Sable/i)
    await press('v')
    await sample('returned',5,false)
    await press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    for(let i=0;i<3;i++)await press('t')
    await flyTo(flight/2)
    await sample('mid',flight/2,true)
    if(roundArt)assert.ok(run.compressedRate>1,'No accelerated flight step')
    await flyTo(flight-1)
    await sample('approach',flight-1,true)
    await flyTo(flight+1)
    await sample('impact',flight+1,true)
    await press('Home')
    assert.match(await p.innerText('#watch span'),/Your boat · Sable/i)
    await press('v')
    await sample('after',flight+1,false)
    await contacts()
    await weapons()
    run.outcome=await desk.innerText()+'\n'+await drawer.innerText()
    assert.match(run.outcome,/Damaged/i)
    await use('#deskClose')
    await use('#ownWeapons')
    await flyTo(flight+6)
    assert.equal(await p.locator(track+':visible:enabled').count(),0)
    assert.equal(await journal(),saved)
  }catch(error){
    await shot('failure')
    console.error(await p.innerText('body'),report.errors)
    throw error
  }finally{await p.close()}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  await play(browser,'Single',4,36,1440,900,120)
  await play(browser,'Vls',8,24,1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
