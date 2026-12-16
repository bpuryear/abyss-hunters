// BUILD=dist/Abyss.html OUT=/tmp/hull-frame node tools/hull-frame.mjs
import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/hull-frame'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)},offline:true})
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
  const input=page.getByLabel('Scenario ID',{exact:true})
  await input.fill('5')
  await input.press('Tab')
  await click('Begin battle')
  await page.keyboard.press('Space')
  await page.clock.fastForward(100)
  assert.match(await page.innerText('#hintText'),/paused/i)
  assert.equal(await page.innerText('#weather'),'Calm')
  await click('Tern')
  await shot('escort')
  await click('Iowa')
  await page.mouse.move(2,2)
  async function shot(name){
    await page.clock.fastForward(1200)
    await page.screenshot({path:out+'/'+name+'.jpg',quality:90})
    const state=await page.locator('#clock,#speedVal,[data-rate].active').allTextContents()
    const watch=await page.textContent('#watch')
    console.log(name,state,watch)
    assert.match(watch,name==='escort'?/Tern.*Length 123 m/is:/Transit.*Length 270 m/is)
    assert.deepEqual(state,['00:00 / 05:30','1×','9 kn'])
    assert.match(watch,/View [0-9]{3}°/)
    return Number(watch.match(/View ([0-9]{3})°/)[1])
  }
  const start=await shot('normal')
  assert.equal(start,326)
  await page.keyboard.press('v')
  await page.locator('#map:visible').waitFor()
  await page.keyboard.press('v')
  await page.locator('#sea:visible').waitFor()
  assert.equal(await shot('return'),start)
  const scale=page.locator('[data-act=common]')
  await scale.click()
  assert.equal(await shot('matched'),179)
  await scale.click()
  // Cross the beam at the same height, without touching the wheel.
  let previous=start
  for(const name of ['beam','reverse']){
    await page.mouse.move(540,290)
    await page.mouse.down()
    await page.mouse.move(642,290)
    await page.mouse.up()
    await page.mouse.move(2,2)
    const bearing=await shot(name)
    const change=(bearing-previous+360)%360
    assert.ok(change>=33&&change<=37,`${name} changed by ${change} degrees`)
    previous=bearing
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
