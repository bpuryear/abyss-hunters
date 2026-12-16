// BEFORE=1 BUILD=../Abyss-Turn.html OUT=/tmp/loss-before node tools/loss-review.mjs
// BUILD=/tmp/single-before.html OUT=/tmp/loss-old node tools/loss-review.mjs --baseline
// OUT=/tmp/loss-after node tools/loss-review.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {newFront} from '../front.js'
import {newTheatre} from '../breakwater.js'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/loss-review'
const baseline=before||process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
// Resume the storm-preview patrol one second before the hull fails.
const fixture='[103,2,422,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],2815630171]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,runs:[],errors:[],losses:[]}
async function check(viewport,scale=100){
  const url='http://localhost/play'
  const slots={'abyss.single.1':fixture,'abyss.line.1':JSON.stringify(newFront()),'abyss.breakwater.1':JSON.stringify(newTheatre()),
    options:JSON.stringify({scale})}
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=key=>p.keyboard.press(key)
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
  const shot=stage=>p.screenshot({path:out+'/'+viewport.width+'-'+stage+'.jpg',quality:85})
  const summary=p.locator('#singleReview > summary'),slider=p.locator('#reviewTime'),retry=p.locator('#retryMoment')
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const saved=await storage()
  assert.equal(saved['abyss.single.1'],fixture)
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  await p.locator('#home [data-act=continueBattle]').press('Enter')
  await p.waitForSelector('#map:visible')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.match(await p.innerText('#clock'),/^07:02( \/ 120:00)?$/)
  await press('Space')
  const reason=p.locator('#panel[open] #reason')
  await reason.waitFor({state:'visible',timeout:15000})
  const state=await reason.evaluate(el=>{
    const panel=el.closest('#panel'),details=panel.querySelector('#singleReview')
    const stamp=details?panel.querySelector('.passageColumns dt + dd'):el.parentElement.querySelector('strong')
    return {text:el.innerText,stamp:stamp.innerText,folded:!!details&&!details.open,
      direct:el.parentElement===panel,focus:document.activeElement.id,
      visible:[...el.getClientRects()].every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
        el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))}
  })
  await shot('loss')
  const run={viewport,scale,...state,shot:viewport.width+'-loss.jpg'}
  report.runs.push(run)
  console.log(viewport.width,state)
  assert.ok(state.visible)
  assert.match(state.stamp,baseline?/^Final · 07:03$/i:/^07:03$/)
  assert.match(state.text,/storm damage/i)
  assert.equal(/descend/i.test(state.text),before)
  if(!state.folded)report.losses.push(viewport.width+' review already open')
  if(!baseline){
    assert.ok(state.folded&&state.direct)
    assert.equal(state.focus,'panelTitle')
    assert.ok(!await slider.isVisible())
    await summary.press('Enter')
  }
  // BEFORE=1 is the older comparison of storm wording alone.
  if(!before){
    await slider.waitFor()
    assert.equal(await slider.inputValue(),'423')
    assert.ok(await retry.isDisabled())
    await slider.press('ArrowLeft')
    await press('ArrowLeft')
    assert.equal(await slider.getAttribute('aria-valuetext'),'07:01')
    assert.ok(await retry.isEnabled())
    const visibleRetry=()=>retry.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return [r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
    })
    run.retryInSelection=await visibleRetry()
    await shot('selection')
    await press('Escape')
    await reason.waitFor()
    assert.equal(await reason.innerText(),state.text)
    if(!baseline){
      await p.waitForSelector('#singleReview:not([open]) > summary:focus-visible')
      run.returned=await summary.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return {focus:el===document.activeElement,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      })
      assert.ok(run.returned.focus&&run.returned.hit)
      assert.equal(await p.locator('.passageColumns dt + dd').first().innerText(),'07:03')
      await shot('returned')
      await press('Enter')
      await slider.waitFor()
    }
    assert.equal(await slider.getAttribute('aria-valuetext'),'07:01')
    assert.match(await retry.innerText(),/07:01/)
    if(baseline)await retry.press('Enter')
    else{
      await slider.focus()
      for(let i=0;i<4&&!await retry.evaluate(el=>el===document.activeElement);i++)await press('Tab')
      run.retryVisible=await retry.evaluate(el=>el.matches(':focus-visible'))&&await visibleRetry()
      await shot('retry-focus')
      assert.ok(run.retryVisible)
      await press('Enter')
    }
    await p.waitForSelector('#panel',{state:'hidden'})
    run.retry=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),chart:!document.querySelector('#game').classList.contains('exterior')}))
    assert.match(run.retry.clock,/^07:01( \/ 120:00)?$/)
    assert.ok(run.retry.chart&&run.retry.paused)
    await shot('retry')
    assert.deepEqual(await storage(),saved)
    run.storageUnchanged=true
  }
  await p.context().close()
}
try{
  if(!before)await check({width:960,height:600},120)
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
