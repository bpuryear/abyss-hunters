// Deterministic seek/cancel regression at 1x. No state mutation or game hooks.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(30000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:resolve(process.env.BUILD||'dist/Abyss.html'),contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=name=>p.locator('[data-act="'+name+'"]:visible').last().click()
  if(!process.env.BASELINE){
    await click('settings')
    const option=p.locator('#quality')
    assert.equal(await option.inputValue(),'balanced')
    assert.deepEqual((await option.locator('option').evaluateAll(rows=>rows.map(row=>row.value))).sort(),
      ['adaptive','balanced','economy','high'])
    await option.selectOption('high')
    await click('close')
    await p.reload()
    await click('settings')
    assert.equal(await option.inputValue(),'high')
    await option.selectOption('balanced')
    await click('close')
    console.log('High graphics quality persisted across reload')
  }
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.reload()
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>{
    const click=a=>document.querySelector('[data-act="'+a+'"]').click()
    click('single')
    click('chart')
  })
  const clock=()=>p.innerText('#clock')
  await p.clock.runFor(690)
  const before=await clock()
  await p.evaluate(()=>{
    const seek=document.querySelector('[data-act=nextEvent]')
    seek.click()
    seek.click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.clock.runFor(450)
  const after=await clock()
  console.log('690 ms, seek and immediately cancel, 450 ms',before,'→',after)
  assert.match(before,/^00:00/)
  assert.match(after,/^00:01/)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
