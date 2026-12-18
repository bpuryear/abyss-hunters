// --stations starts at 00:00 and repeats Sonar at its original screen coordinates.
// Otherwise start 25 seconds before the first report lapses. All ship state comes from the input journal.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar} from '../captain-save.js'
const out=process.env.OUT||'results/contact-watch'
await mkdir(out,{recursive:true})
const stations=process.argv.includes('--stations')
const baseline=process.argv.includes('--baseline')
const priorReady=baseline||process.argv.includes('--prior-ready')
const cue=process.argv.includes('--prior-cue')?'':' · Manual launch'
const chartCue=!cue||process.argv.includes('--prior-view')?'':' · Chart stays open'
const targetHeading=priorReady||!cue?'Order · Kelda':'Target · Kelda'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const result={baseline,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const state=startCareerPatrol('raider')
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
const journal=[[0,'ocean207-2',0,'manual']]
if(!stations){
  journal.push([0,'survey','Sonar'])
  order(state,'survey','Sonar')
  while(state.time<167){step(state);respond(state)}
  assert.equal(state.battle.reportUntil.C05-state.time,25)
}
assert.ok(saveWar({version:2,name:stations?'Ames':'Reid',seed:7},[],state,journal,null,storage).ok)
const url='http://localhost/watch'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const sizes=[[1440,900,120],[1920,1080,100]]
  if(stations)sizes.unshift([1280,720,100])
  for(const [width,height,scale] of sizes){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
      {name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:storage.value}
    ]}]}})
    p.setDefaultTimeout(45000)
    p.on('pageerror',e=>result.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const use=selector=>p.locator(selector+':visible').press('Enter')
    const act=name=>'[data-act='+name+']'
    const contacts=async()=>{
      if(await p.locator('#patrolDesk').isVisible())return
      await use('#contactToggle')
    }
    const advance=async n=>{
      for(let i=0;i<n;i++){
        if(await p.locator('[data-act=pause].active').isVisible())await use(act('pause'))
        await p.clock.fastForward(1000)
      }
      if(!await p.locator('[data-act=pause].active').isVisible())await use(act('pause'))
      await contacts()
    }
    const run={width,height,scale}
    result.runs.push(run)
    const capture=async key=>{
      run[key]=await p.innerText('#weaponDrawer')
      assert.ok(await p.locator("#deskBody").evaluate(el=>el.scrollHeight<=el.clientHeight+1),key+" clipped")
      await p.screenshot({path:out+'/'+width+'-'+key+'.jpg',quality:87})
    }
    await use('#continueCareer')
    if(stations){
      await contacts()
      await stationReplay(p,run)
      await p.close()
      continue
    }
    await use('#ownWeapons')
    await contacts()
    const position=async()=>p.locator('#helm').boundingBox()
    const original=await position()
    const focused=()=>p.evaluate(()=>document.activeElement.id)
    assert.equal(await p.locator('#patrolDesk #tubePanel').count(),0)
    await use('#centerSable')
    assert.equal(await p.isVisible('#patrolDesk'),true)
    await use('#ownSystems')
    assert.equal(await p.getAttribute('#patrolDesk','data-page'),'Systems')
    await p.keyboard.press('Escape')
    assert.equal(await focused(),'ownSystems')
    await p.keyboard.press('Escape')
    assert.equal(await focused(),'ownWeapons')
    await p.screenshot({path:out+'/'+width+'-helm.jpg',quality:87})
    await contacts()
    await p.locator('#ownWeapons').click()
    assert.deepEqual(await position(),original)
    const heavy=p.locator(act('prepareHeavy'))
    await use(act('prepareHeavy'))
    assert.equal(await heavy.getAttribute('aria-pressed'),'true')
    await capture('inventory')
    await use('[data-unit=C05]')
    assert.equal(await heavy.isEnabled(),true)
    await advance(1)
    assert.equal(await heavy.isEnabled(),false)
    await capture('expiry')
    await advance(1)
    assert.equal(await heavy.isEnabled(),false)
    await use('#deskClose')
    assert.equal(await focused(),'contactToggle')
    assert.equal(await p.isVisible(act('updateContact')),false)
    assert.equal(await p.isVisible('#weaponDrawer'),true)
    await contacts()
    await use(act('updateContact'))
    await advance(5)
    await use('#deskClose')
    await use('#ownWeapons')
    await p.keyboard.press('Escape')
    await use(act('leaveCareer'))
    await use(act('saveCaptainExit'))
    await p.waitForSelector('#continueCareer:visible')
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    await contacts()
    assert.match(await p.innerText('#deskBody'),/Updating Kelda · 7 s/)
    await advance(7)
    assert.match(await p.innerText('[data-unit=C05] time'),/03:00/)
    assert.equal(await heavy.isEnabled(),true)
    const inventory=priorReady?'6 torpedoes · 1 VLS':'6 torpedoes · 1 VLS round'
    const reload=async()=>{
      await p.reload()
      await use('#continueCareer')
      await use('#ownWeapons')
      await contacts()
    }
    const saveAndReload=async()=>{
      await use('#deskClose')
      await use('#closeWeapons')
      await p.keyboard.press('Escape')
      await use(act('leaveCareer'))
      await use(act('saveCaptainExit'))
      await p.waitForSelector('#continueCareer:visible')
      await reload()
    }
    const status=async()=>({
      time:await p.innerText('#clock'),helm:await p.innerText('#ownWeapons small'),
      note:await p.innerText('#tubeNote'),order:await p.innerText('#weaponTarget'),
      ammo:await p.innerText('#tubeStatus'),camera:await p.getAttribute('#watch','data-mode'),
      selected:await p.locator('#unitList [aria-pressed=true]').getAttribute('data-unit')
    })
    const reselect=async()=>{
      await p.locator(act('preparedContact')).focus()
      await p.keyboard.down('Enter')
      await p.keyboard.down('Enter')
      await p.keyboard.up('Enter')
      const focus=await p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act)
      if(!baseline)assert.equal(focus,'weaponTarget')
      return focus
    }
    for(const [name,kind,elapsed,left] of [['Heavy','Heavy',7,17],['VLS','Vls',3,5]]){
      const trial=run[kind]={}
      await use('[data-unit=C05]')
      await use(act('prepare'+kind))
      await advance(elapsed)
      await use(act('pause'))
      await contacts()
      await use('[data-unit=P8]')
      trial.running=await status()
      assert.equal(trial.running.ammo,inventory)
      assert.equal(trial.running.selected,'P8')
      assert.equal(trial.running.order,targetHeading)
      await capture(kind+'-running')
      if(!baseline)assert.equal(trial.running.note,name+' · Preparing'+cue)
      await use(act('pause'))
      await contacts()
      const paused=await status()
      assert.equal(paused.helm,'Prep '+left+' s')
      if(!priorReady){
        assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Kelda')
        assert.equal(await p.getAttribute('#ownWeapons small','data-round'),kind==='Vls'?'VLS':'Heavy torpedo')
      }
      assert.equal(paused.selected,'P8')
      assert.equal(paused.order,targetHeading)
      assert.equal(paused.ammo,inventory)
      if(!baseline)assert.equal(paused.note,name+' · Paused with game'+cue)
      await saveAndReload()
      trial.restored=await status()
      assert.deepEqual(trial.restored,paused)
      await capture(kind+'-inspection')
      assert.equal(await p.isVisible(act('fire')),false)
      trial.focus=await reselect()
      trial.reselected=await status()
      assert.equal(trial.reselected.selected,'C05')
      for(const field of ['time','helm','ammo','order','camera'])assert.equal(trial.reselected[field],paused[field])
      await p.keyboard.press('Enter')
      trial.secondEnter=await status()
      if(baseline){
        assert.equal(trial.focus,'standDown')
        assert.equal(await p.isVisible(act('standDown')),false)
        await reload()
        await reselect()
      }else assert.deepEqual(trial.secondEnter,trial.reselected)
      await advance(left-1)
      trial.last=await status()
      assert.equal(trial.last.helm,'Prep 1 s')
      assert.equal(await p.isEnabled(act('fire')),false)
      await advance(1)
      trial.ready=await status()
      assert.equal(trial.ready.helm,priorReady?'Ready · Kelda':'Ready')
      if(!priorReady)assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Kelda')
      assert.equal(trial.ready.ammo,inventory)
      if(!baseline)assert.equal(trial.ready.note,name+' · Ready to launch'+(priorReady?'':chartCue+' · Launch keeps time paused'))
      assert.ok(await p.isEnabled(act('fire')))
      // Let the clock run past Ready. Only a separate launch may debit stock.
      await advance(1)
      assert.equal(await p.innerText('#tubeStatus'),inventory)
      assert.equal(await p.innerText(act('fire')),'Launch · Kelda')
      await use(act('fire'))
      trial.launched=await status()
      assert.equal(trial.launched.order,'Launched at Kelda')
      assert.equal(trial.launched.ammo,kind==='Heavy'?inventory.replace('6 torpedoes','5 torpedoes'):priorReady?'6 torpedoes · 0 VLS':'6 torpedoes · 0 VLS rounds')
      // Restore the same partial job and let it finish while inspecting Traffic.
      await reload()
      await advance(left)
      trial.remoteReady=await status()
      assert.equal(trial.remoteReady.note,priorReady?trial.ready.note:name+(kind==='Vls'?'':' torpedo')+' loaded · Inspecting Royal Viking Star. Select Kelda to confirm. Camera stays put. Weapons stays open for launch.')
      if(!priorReady)assert.ok(await p.isVisible('#ownWeapons.loaded:not(.ready)'))
      assert.equal(trial.remoteReady.ammo,inventory)
      assert.equal(trial.remoteReady.order,targetHeading)
      assert.equal(trial.remoteReady.selected,'P8')
      assert.equal(trial.remoteReady.helm,priorReady?'Ready · Kelda':'Reselect ship')
      if(!priorReady)assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Kelda')
      assert.equal(trial.remoteReady.time,trial.ready.time)
      assert.equal(await p.isVisible(act('fire')),false)
      await capture(kind+'-ready')
      if(!priorReady){
        await saveAndReload()
        assert.deepEqual(await status(),trial.remoteReady)
      }
      await reselect()
      if(!priorReady){
        assert.deepEqual(await status(),trial.ready)
        assert.ok(await p.isVisible('#ownWeapons.ready:not(.loaded)'))
        await capture(kind+'-enabled')
      }
      assert.equal(await p.innerText('#tubeStatus'),inventory)
      assert.ok(await p.isEnabled(act('fire')))
      await use(act('standDown'))
      assert.equal(await p.isVisible(act('fire')),false)
      assert.equal(await p.innerText('#tubeStatus'),inventory)
      console.log(width,name,trial.focus,trial.ready.time)
    }
    await use('[data-unit=P8]')
    await capture('protected')
    assert.match(run.protected,/Protected traffic/)
    assert.match(run.protected,/6 torpedoes/)
    assert.ok(!await heavy.isVisible())
    await use('#speedEdit')
    assert.equal(await p.isVisible('#patrolDesk'),true)
    await use('#speedControls .fineSpeed button:last-child')
    assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-labelledby')),'speedEdit')
    assert.equal(await p.inputValue('#speed'),'10')
    assert.deepEqual(await position(),original)
    await contacts()
    assert.equal(await p.getAttribute('[data-unit=P8]','aria-pressed'),'true')
    assert.equal(await p.innerText('#clock'),'03:33')
    run.helm=await p.innerText('#boatBar')
    await use('#closeWeapons')
    await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
    await use(act('foeCam'))
    await p.waitForSelector('#game.exterior #sea:visible')
    assert.equal(await p.getAttribute('#watch','data-mode'),'observer')
    assert.equal(await p.isVisible('#centerSable'),false)
    assert.match(await p.innerText('#helm .helmIdentity'),/^Sable · Manual$/i)
    await p.screenshot({path:out+'/'+width+'-observer.jpg',quality:90})
    await use(act('returnSable'))
    assert.equal(await focused(),'cameraToggle')
    assert.equal(await p.getAttribute('#watch','data-mode'),'own')
    await contacts()
    await use('[data-unit=C05]')
    assert.equal(await p.getAttribute('#watch','data-mode'),'own')
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('#clock'),'03:33')
    assert.deepEqual(await position(),original)
    run.camera=await p.getAttribute('#watch','data-mode')
    await p.screenshot({path:out+'/'+width+'-exterior.jpg',quality:87})
    if(!baseline){
      // Inspect a different report in the exterior without switching subjects.
      await use('#ownWeapons')
      await use(act('prepareHeavy'))
      await use('[data-unit=P8]')
      await reselect()
      assert.equal(await p.getAttribute('#watch','data-mode'),'own')
      assert.ok(await p.isVisible('#game.exterior #sea'))
      assert.equal(await p.innerText('#ownWeapons small'),'Prep 24 s')
      // Reuse the original 25-second journal. Heavy is ready for one second.
      await p.evaluate(raw=>localStorage.setItem('abyss.captain.1',raw),storage.value)
      await reload()
      await use('[data-unit=C05]')
      await use(act('prepareHeavy'))
      await use('[data-unit=P8]')
      await advance(24)
      assert.equal(await p.innerText('#ownWeapons small'),priorReady?'Ready · Kelda':'Reselect ship')
      await use(act('pause'))
      await p.locator(act('preparedContact')).focus()
      await p.clock.fastForward(1000)
      assert.equal(await focused(),'weaponTarget')
      await use(act('pause'))
      await contacts()
      run.expired=await status()
      assert.equal(run.expired.time,'03:12')
      assert.equal(run.expired.selected,'P8')
      assert.equal(run.expired.ammo,inventory)
      assert.doesNotMatch(run.expired.helm,/Prep|Ready|Kelda/)
      assert.equal(await p.isVisible('#tubeMeter'),false)
      for(const key of ['preparedContact','standDown','fire'])assert.equal(await p.isVisible(act(key)),false)
    }
    await p.close()
    console.log(width,'passed')
  }
  assert.deepEqual(result.errors,[])
  await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n')
  if(stations&&!baseline)for(const run of result.runs)assert.deepEqual(run.failures,[],String(run.width))
}finally{await browser.close()}

async function stationReplay(p,run){
  const failures=run.failures=[]
  const check=(ok,msg)=>{if(!ok)failures.push(msg)}
  const snapshot=async (stage,busy=false,running=false)=>{
    const frame=run[stage]=await p.evaluate(()=>{
      const q=selector=>document.querySelector(selector)
      const buttons={}
      for(const b of document.querySelectorAll('#deskClose,#surveyStations button')){
        const {x,y,width,height}=b.getBoundingClientRect()
        buttons[b.id||b.textContent]={x,y,width,height,visible:[4,width-4].every(dx=>[4,height-4].every(dy=>b.contains(document.elementFromPoint(x+dx,y+dy))))}
      }
      const list=q('#unitList'),focus=document.activeElement
      const bounds=list.getBoundingClientRect(),rect=focus.getBoundingClientRect()
      const style=getComputedStyle(focus),ring=parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset)
      const desk=q('#patrolDesk').getBoundingClientRect()
      const clear=[...document.querySelectorAll('#hint,#top .stations,#top .timer')].every(el=>{
        const r=el.getBoundingClientRect()
        return r.bottom<=desk.top||r.top>=desk.bottom||r.right<=desk.left||r.left>=desk.right
      })
      const fits=[...list.querySelectorAll('[data-unit]')].every(el=>el.scrollHeight<=el.clientHeight+1)
      return {buttons,clear,fits,scroll:list.scrollTop,overflow:list.scrollHeight-list.clientHeight,
        focus:focus.dataset.unit||focus.id,inside:focus.matches(':focus-visible')&&ring>0&&
          rect.top-ring>=bounds.top-1&&rect.bottom+ring<=bounds.bottom+1&&
          rect.left-ring>=bounds.left-1&&rect.right+ring<=bounds.left+list.clientWidth+1&&
          focus.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),
        paused:!!q('[data-act=pause].active'),time:q('#clock').innerText,station:q('#surveyStations').innerText,hint:q('#hintText').innerText,
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
        selected:q('#unitList [aria-pressed=true]')?.dataset.unit,rows:q('#unitList').innerText,
        active:q('#surveyStations [aria-pressed=true]')?.textContent}
    })
    for(const [key,button] of Object.entries(frame.buttons)){
      const initial=run.initial.buttons[key]
      check(button.visible,stage+' obscured '+key)
      check(['x','y','width','height'].every(k=>Math.abs(button[k]-initial[k])<=1),stage+' moved '+key)
    }
    check(frame.clear,stage+' overlaps messages or navigation')
    check(frame.fits,stage+' clipped roster text')
    assert.deepEqual(frame.orders,run.initial.orders)
    if(run.selected)assert.equal(frame.selected,'C05')
    assert.equal(frame.paused,!running)
    if(busy)assert.match(frame.station,/\d+ s\n[\s\S]*\nSonar(?: · N to advance)?$/)
    assert.equal(frame.active,busy?'Sonar':undefined)
    check(frame.station.includes('N to advance')===(busy&&!running),stage+' advance hint')
    check(frame.hint.includes('N to stop')===running,stage+' stop hint')
    if(!stage.startsWith('tab'))await p.screenshot({path:out+'/'+run.width+'-'+stage+'.jpg',quality:87})
    return frame
  }
  const first=await snapshot('initial')
  const {x,y,width,height}=first.buttons.Sonar
  const press=k=>p.keyboard.press(k)
  const hit=()=>p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.textContent||null,[x+width/2,y+height/2])
  for(let i=1;i<=4;i++){
    // Reacquire Sonar only on the old build so the baseline can finish all four reports.
    const point=await hit()
    if(baseline&&point!=='Sonar')await p.getByRole('button',{name:'Sonar',exact:true}).click()
    else await p.mouse.click(x+width/2,y+height/2)
    await snapshot('busy'+i,true)
    await press('n')
    await p.clock.fastForward(50)
    await snapshot('running'+i,true,true)
    if(i===1){
      await press('n')
      await snapshot('stopped',true)
      await press('Escape')
      assert.ok(await p.isHidden('#patrolDesk'))
      await p.locator('#contactToggle').press('Enter')
      await snapshot('reopened',true)
      await press('n')
    }
    await p.clock.fastForward(1000)
    const report=await snapshot('report'+i)
    assert.equal(report.time,'00:'+12*i)
    assert.ok(report.rows.includes(['Kelda','Tern','Skeld','Petrel'][i-1]))
    report.originalHit=await hit()
    check(report.originalHit==='Sonar','original point hits '+report.originalHit+' after report '+i)
    if(i===1){
      await p.locator('[data-unit=C05]').press('Enter')
      await snapshot('selected')
    }
  }
  await p.locator('#deskClose').focus()
  const rows=await p.locator('#unitList [data-unit]:visible').evaluateAll(rows=>rows.map(el=>el.dataset.unit))
  assert.equal(rows.length,5)
  for(let i=0;i<20&&rows.length;i++){
    await press('Tab')
    if(!await p.locator('#unitList [data-unit]:focus').count())continue
    const frame=await snapshot('tab'+i)
    assert.equal(frame.focus,rows.shift())
    check(frame.inside,'clipped focus '+frame.focus)
  }
  assert.deepEqual(rows,[])
  console.log(run.width,failures.length,'failures')
}
