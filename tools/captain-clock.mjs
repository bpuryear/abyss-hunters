// Run with BUILD=<offline HTML> OUT=<directory>. Add --baseline for the previous focus behavior.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {canVolunteer} from '../captain-calendar.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-clock',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=new URL('../docs/evidence/survey-window/after.json',import.meta.url)
const reportSource=JSON.parse(await readFile(fixture)).saves.near
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  saveSha256:createHash('sha256').update(reportSource).digest('hex'),runs:[],errors:[],passed:false}

// Stop at departure and find the last reachable tick before the time cutoff.
function distanceCheckpoint(){
  let slot=reportSource
  const storage={getItem:()=>slot,setItem:(_,value)=>{slot=value}}
  const {career}=loadCaptain(storage)
  const {state,inputs}=prepareDeparture(career)
  order(state,'speed',0)
  inputs.push([0,'speed',0])
  let prior
  while(state.time<1140&&!state.result){
    step(state)
    respond(state)
    if(canVolunteer(state)){
      if(state.time>900)prior=structuredClone(state)
    }else if(prior)break
  }
  assert.ok(prior&&state.time<1140)
  assert.ok(saveCaptain(career,prior,inputs,reportSource,storage).ok)
  return slot
}

async function play(width,height,scale,paused,key,raw=reportSource){
  const run={width,height,scale,paused,key}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+[width,paused?'paused':'running',key,stage].join('-')+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    const clock=q('#clock'),caption=getComputedStyle(clock,'::after')
    const task=q('#patrolTaskNow')
    const taskLines=[...task.children].map(el=>{
      const r=document.createRange()
      r.selectNodeContents(el)
      return r.getClientRects().length
    })
    return {taskLines,ordersOpen:!q('#patrolDesk').hidden,focus:document.activeElement.id||document.activeElement.dataset.act,
      clock:clock.innerText,caption:caption.content,captionVisible:caption.content!=='none'&&clock.checkVisibility({visibilityProperty:true,opacityProperty:true})&&
      caption.display!=='none'&&caption.visibility==='visible'&&+caption.opacity>0&&parseFloat(caption.fontSize)>0,
      size:[clock.clientWidth,clock.scrollWidth,clock.clientHeight,clock.scrollHeight],
      fits:clock.scrollWidth<=clock.clientWidth&&clock.scrollHeight<=clock.clientHeight,paused:!!q('[data-act=pause].active'),
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    run.before=await read()
    if(key==='distance'||key==='elsewhere'||key==='held'){
      const desk=p.locator('#patrolDesk[data-page=Orders]:visible')
      await p.keyboard.press('Space')
      await p.locator('#patrolTaskNow').press('Enter')
      await p.keyboard.press('Tab')
      assert.ok(await desk.locator('[data-act=volunteerSurvey]:focus').isVisible())
      if(key==='elsewhere')await p.keyboard.press('Tab')
      if(key==='held')await p.keyboard.down('Space')
      const prior=await read()
      await p.clock.fastForward(1000)
      if(key==='held')await p.keyboard.up('Space')
      run.after=await read()
      run.updated=await desk.innerText()
      assert.ok(run.after.ordersOpen&&!run.after.paused)
      assert.notEqual(run.after.clock,prior.clock)
      assert.deepEqual(run.after.helm,prior.helm)
      assert.equal(await slot(),raw)
      assert.equal(await desk.locator('[data-act=volunteerSurvey]').count(),0)
      if(key==='elsewhere'){
        assert.ok(prior.focus&&prior.focus!=='volunteerSurvey')
        assert.equal(run.after.focus,prior.focus)
        assert.equal(await desk.locator('#surveyStatus').count(),0)
      }else{
        assert.equal(run.after.focus,'surveyStatus')
        assert.match(run.updated,key==='distance'?/Survey out of reach · Free patrol continues/:/Survey closed · Free patrol continues/)
        await p.keyboard.press('Enter')
        assert.deepEqual(await read(),run.after)
      }
      await shot('activation')
      return
    }
    assert.equal(run.before.clock,'19:00')
    assert.ok(run.before.paused)
    assert.deepEqual(run.before.helm,[22,0,38])
    assert.equal(run.before.caption,'"Elapsed"')
    assert.ok(run.before.captionVisible&&run.before.fits)
    assert.deepEqual(run.before.taskLines,[1,1])
    assert.equal(await slot(),raw)
    await shot('task')
    if(!paused)await p.keyboard.press('Space')
    const task=p.locator('#patrolTaskNow'),desk=p.locator('#patrolDesk[data-page=Orders]:visible')
    const offer=p.locator('[data-act=volunteerSurvey]'),status=p.locator('#surveyStatus:visible')
    await task.press('Enter')
    run.orders=await desk.innerText()
    assert.ok(run.orders.includes('19 June · 06:19:00 UTC'))
    assert.ok(run.orders.includes('East closed 06:30–06:35 UTC'))
    assert.ok(run.orders.includes(baseline?'Start now.':'Last start now · Finish at 06:20 UTC'))
    await p.keyboard.press('Tab')
    assert.ok(await offer.evaluate(el=>el===document.activeElement))
    await shot('orders')
    await p.clock.fastForward(1000)
    run.after=await read()
    run.updated=await desk.innerText()
    assert.equal(run.after.paused,paused)
    assert.equal(run.after.clock,paused?'19:00':'19:01')
    assert.deepEqual(run.after.helm,run.before.helm)
    assert.ok(run.updated.includes(paused?'19 June · 06:19:00 UTC':'19 June · 06:19:01 UTC'))
    assert.equal(await offer.count(),Number(paused))
    assert.equal(run.after.focus,paused?'volunteerSurvey':baseline?'deskClose':'surveyStatus')
    if(!paused&&!baseline)assert.equal(await status.innerText(),'Survey closed · Free patrol continues')
    await shot('focused')
    await p.keyboard.press(key)
    run.activation=await read()
    await shot('activation')
    assert.deepEqual(run.activation.helm,run.before.helm)
    assert.equal(run.activation.paused,paused)
    assert.equal(run.activation.clock,run.after.clock)
    assert.equal(run.activation.ordersOpen,!paused&&!baseline)
    assert.deepEqual(run.activation.taskLines,[1,1])
    assert.equal(await slot(),raw)
    if(paused){
      assert.match(run.activation.task,/Survey · 0 \/ 60 s/i)
      await p.keyboard.press('Space')
      for(let tick=1;tick<=59;tick++)await p.clock.fastForward(1000)
      run.penultimate=await read()
      assert.equal(run.penultimate.clock,'19:59')
      assert.match(run.penultimate.task,/59 \/ 60 s/)
      await p.clock.fastForward(1000)
      run.result=await read()
      assert.equal(run.result.clock,'20:00')
      assert.match(run.result.task,/Weather report sent/)
      assert.deepEqual(run.result.helm,run.before.helm)
      await shot('sent')
    }else{
      assert.match(run.activation.task,/Free patrol/)
      if(!baseline){
        assert.deepEqual(run.activation,run.after)
        await p.keyboard.press('Tab')
        run.tab=await desk.locator('button:focus:visible:enabled').innerText({timeout:2000})
        await p.keyboard.press('Escape')
      }
      assert.ok(await task.evaluate(el=>el===document.activeElement))
      await p.keyboard.press('Enter')
      assert.ok(await desk.isVisible())
      assert.equal(await status.count(),0)
      assert.equal(await offer.count(),0)
      await p.clock.fastForward(1000)
      run.reopened=await read()
      assert.equal(run.reopened.clock,'19:02')
      assert.equal(run.reopened.paused,false)
      assert.deepEqual(run.reopened.helm,run.before.helm)
    }
    run.unchangedSave=await slot()===raw
    assert.ok(run.unchangedSave)
    console.log(width,paused,key,run.after.focus,run.activation.ordersOpen)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  if(process.argv.includes('--edges')){
    assert.ok(!baseline)
    for(const key of ['held','elsewhere','distance']){
      const save=key==='distance'?distanceCheckpoint():reportSource
      await play(1440,900,120,false,key,save)
      await play(1920,1080,100,false,key,save)
    }
  }else for(const paused of [false,true])for(const key of ['Enter','Space']){
    await play(1440,900,120,paused,key)
    await play(1920,1080,100,paused,key)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
