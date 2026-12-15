// Run from the project root. BASELINE=1 checks the older build for comparison.
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.127.0.html':'dist/Abyss.html'))
const out=process.env.OUT||'docs/evidence/core128/guard'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const result={chromium:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),baseline,errors:[]}
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.setDefaultTimeout(120000)
  page.on('pageerror',e=>result.errors.push(e.message))
  await page.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto('http://localhost/play')
  const key=k=>page.keyboard.press(k)
  const route=()=>page.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    panel:!!document.querySelector('#panel[open]'),
    main:document.querySelector('#mainLane').innerText,
    other:document.querySelector('#alternateLane').innerText,
    control:document.querySelector('[data-act=changeLane]').innerText,
    plotting:document.querySelector('[data-act=waypoint]').getAttribute('aria-pressed')
  }))
  const pause=async()=>{
    await page.waitForSelector('#mainLane:visible')
    if(!await page.isVisible('[data-act=pause].active'))await key('Space')
    assert.ok((await route()).paused)
  }
  const unchanged=async k=>{
    const before=await route()
    await key(k)
    assert.deepEqual(await route(),before,k+' altered the exit or dialog state')
  }
  await key('ArrowRight')
  await key('Enter')
  const field=page.locator('#encounterNumber')
  await field.waitFor()
  await key('q')
  assert.equal(await field.inputValue(),'q')
  assert.equal(await field.getAttribute('aria-invalid'),'true')
  assert.ok(await field.evaluate(e=>e===document.activeElement))
  result.planner='q remained in the focused scenario field'
  await page.click('[data-size=crossing]')
  await page.click('[data-duty=exchange]')
  await field.fill('70019')
  await page.click('[data-act=launchPlan]')
  await pause()
  result.pilot=await route()
  assert.match(result.pilot.control,/Booking 01:00/)
  await unchanged('q')
  await page.reload()
  await page.click('[data-act=single]')
  await pause()
  result.drill=await route()
  assert.match(result.drill.control,baseline?/Switch passage/:/Switch exit/)
  await unchanged('q')
  console.log('Coastal drill retained route')
  await page.reload()
  await key('Enter')
  await pause()
  if(await page.isVisible('#sea'))await key('v')
  await page.locator('[data-act=waypoint]').click()
  result.plot=await route()
  assert.equal(result.plot.plotting,'true')
  await unchanged('q')
  await key('Escape')
  result.opening=await route()
  assert.equal(result.opening.plotting,'false')
  assert.match(result.opening.control,baseline?/Compare routes/i:/Compare exits/i)
  result.modifiers=['Shift+q','Alt+q','Control+q','Meta+q']
  for(const k of result.modifiers)await unchanged(k)
  await key('q')
  result.review=await page.isVisible('#passageReview')
  assert.equal(result.review,!baseline)
  if(result.review){
    const focus=()=>page.evaluate(()=>document.activeElement.dataset.act)
    assert.equal(await focus(),'close')
    const review=await page.innerText('#passageReview')
    await unchanged('q')
    assert.equal(await page.innerText('#passageReview'),review)
    assert.equal(await focus(),'close')
    await key('Enter')
    assert.deepEqual(await route(),result.opening)
    await key('q')
    assert.ok(await page.isVisible('#passageReview'))
    await key('Escape')
    await page.waitForSelector('#panel',{state:'hidden'})
    assert.deepEqual(await route(),result.opening)
    result.returns=['Enter on Keep course','Escape']
  }else assert.deepEqual(await route(),result.opening)
  assert.deepEqual(result.errors,[])
  result.pass=true
  console.log('PASS',result.sha256,result.review)
}finally{
  await browser.close()
  await writeFile(out+'/'+(baseline?'previous':'current')+'.json',JSON.stringify(result,null,2)+'\n')
}
