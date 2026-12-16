// Run with BUILD=<offline HTML> OUT=<directory>. Add --baseline for the previous clock.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/captain-clock',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=new URL('../docs/evidence/survey-window/after.json',import.meta.url)
const raw=JSON.parse(await readFile(fixture)).saves.near
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  saveSha256:createHash('sha256').update(raw).digest('hex'),runs:[],errors:[],passed:false}

async function play(width,height,scale){
  const run={width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    const clock=q('#clock'),caption=getComputedStyle(clock,'::after')
    return {clock:clock.innerText,caption:caption.content,captionVisible:caption.content!=='none'&&clock.checkVisibility({visibilityProperty:true,opacityProperty:true})&&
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
    assert.equal(run.before.clock,'19:00')
    assert.ok(run.before.paused)
    assert.deepEqual(run.before.helm,[22,0,38])
    assert.equal(run.before.caption,baseline?'none':'"Elapsed"')
    if(!baseline)assert.ok(run.before.captionVisible&&run.before.fits)
    assert.equal(await slot(),raw)
    await shot('task')
    // Resume before opening Orders. Hold the animation clock until Tab reaches the offer.
    await p.keyboard.press('Space')
    await p.locator('#patrolTaskNow').press('Enter')
    const desk=p.locator('#patrolDesk[data-page=Orders]:visible')
    const offer=p.locator('[data-act=volunteerSurvey]')
    run.orders=await desk.innerText()
    assert.ok(run.orders.includes(baseline?'Elapsed from 06:00 UTC':'19 June · 06:19:00 UTC'))
    assert.ok(run.orders.includes(baseline?'East closed 30:00–35:00':'East closed 06:30–06:35 UTC'))
    await p.keyboard.press('Tab')
    assert.ok(await offer.evaluate(el=>el===document.activeElement))
    await shot('orders')
    await p.clock.fastForward(1000)
    run.after=await read()
    assert.equal(run.after.clock,'19:01')
    assert.deepEqual(run.after.helm,run.before.helm)
    run.updated=await desk.innerText()
    if(!baseline)assert.ok(run.updated.includes('19 June · 06:19:01 UTC'))
    assert.equal(await offer.count(),0)
    run.focus=await p.evaluate(()=>document.activeElement.id)
    assert.equal(run.focus,'deskClose')
    await shot('expired')
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'patrolTaskNow')
    run.unchangedSave=await slot()===raw
    assert.ok(run.unchangedSave)
    console.log(width,run.after.clock,run.focus)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
