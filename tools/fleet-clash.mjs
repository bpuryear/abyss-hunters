// BUILD=dist/Abyss.html OUT=/tmp/clash-play node tools/fleet-clash.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/clash-play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/Abyss.html'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await page.clock.install({time:now})
  await page.goto(url)
  await page.clock.pauseAt(new Date(+now+60000))
  const click=text=>page.getByText(text,{exact:true}).last().click()
  await click('Scenario setup')
  await click('Coastal drill')
  const mode=page.locator('#fleetClash')
  assert.equal(await mode.getAttribute('aria-pressed'),'false')
  await mode.click()
  const input=page.getByLabel('Scenario ID',{exact:true})
  await input.fill('5')
  await input.press('Tab')
  assert.equal(await mode.getAttribute('aria-pressed'),'true')
  await click('Begin battle')
  await page.keyboard.press('Space')
  await page.clock.fastForward(100)
  assert.match(await page.innerText('#hintText'),/paused/i)
  await click('Iowa')
  await page.mouse.move(2,2)
  await page.clock.fastForward(1200)
  assert.match(await page.innerText('#watch'),/Observing AI.*Length 270 m/is)
  await page.keyboard.press('Space')

  // The exterior caps each frame at a second. Keep the same fractional
  // offset through all samples and freeze the clock during the screenshots.
  let time=0
  async function skipOnChart(second){
    await page.keyboard.press("v")
    await page.locator("#map:visible").waitFor()
    await advance(second)
    await page.keyboard.press("v")
    await page.locator("#sea:visible").waitFor()
  }
  async function advance(second){
    while(time<second){
      await page.clock.fastForward(1000)
      time++
    }
  }
  async function shot(second,name){
    await advance(second)
    const clock=await page.innerText('#clock')
    assert.equal(clock.slice(0,5),'00:'+String(second).padStart(2,'0'))
    assert.equal(await page.innerText('[data-rate].active'),'1×')
    await page.screenshot({path:out+'/'+name+'.jpg',quality:89})
    const watch=await page.innerText('#watch')
    const event=await page.innerText('#report:visible')
    console.log(name,clock,watch,event,await page.innerText('#hintText'))
    return {watch,event}
  }
  await page.clock.fastForward(128)
  const warning=await shot(8,'08-warning')
  const last=await shot(11,'11-before')
  assert.match(last.event,/Fire at 00:12/)
  const burst=await shot(12,'12-burst')
  const smoke=await shot(13,'13-smoke')
  const impact=await shot(15,'15-report')
  assert.equal(await page.innerText('#depthVal'),'0 m')
  assert.match(impact.watch,/Your boat.*Sable.*Drive leak/is)
  await skipOnChart(42)
  const other=await shot(43,'43-tern')
  await click('Iowa')
  await page.mouse.move(2,2)
  const second=await shot(47,'47-return')
  assert.match(second.event,/Iowa fires at Tern/)
  assert.match(second.watch,/Observing AI.*Length 270 m/is)
  await skipOnChart(49)
  const result=await shot(50,'50-tern')
  assert.match(warning.event,/Iowa challenges Sable/)
  assert.match(burst.event,/Iowa fires at Sable/)
  assert.match(impact.event,/Iowa hit Sable.*Drive damaged.*Flooding/i)
  assert.match(other.event,/Iowa challenges Tern/)
  assert.match(result.event,/Iowa hit Tern.*Damaged/)
  for(const frame of [burst,smoke])assert.match(frame.watch,/Observing AI.*Length 270 m/is)
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
