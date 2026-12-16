// BUILD=dist/Abyss.html OUT=/tmp/capital-play/new node tools/capital-patrol.mjs
import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/capital-play/new'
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
  const input=page.getByLabel('Scenario ID',{exact:true})
  await input.fill('5')
  await input.press('Tab')
  await click('Begin battle')
  await page.keyboard.press('Space')
  await page.clock.fastForward(100)
  assert.match(await page.innerText('#hintText'),/paused/i)
  assert.equal(await page.innerText('#weather'),'Calm')
  await click('Iowa')
  await page.mouse.move(2,2)
  async function shot(name){
    await page.clock.fastForward(1200)
    await page.screenshot({path:out+'/'+name+'.jpg',quality:95})
    const state=await page.locator('#clock,#speedVal,[data-rate].active').allTextContents()
    console.log(name,state,await page.textContent('#watch'))
    assert.deepEqual(state,['00:00 / 05:30','1×','9 kn'])
  }
  await shot('normal')
  assert.match(await page.textContent('#watch'),/Observing AI · TransitView 326° NW.*Length 270 m/is)
  await click('Photo mode')
  // Step back to fit the whole hull at broadside, then zoom in for deck detail.
  async function photo(pose,delta,name){
    await page.selectOption('#orbit',pose)
    await page.mouse.move(720,450)
    await page.mouse.wheel(0,delta)
    await page.locator('#orbit option[value=free]:checked').waitFor({state:'attached'})
    await shot(name)
  }
  await photo('beam',200,'beam')
  await photo('quarter',-500,'close')
  await page.locator('[data-act=leavePhoto]').click()
  await page.keyboard.press('v')
  await page.locator('#map:visible').waitFor()
  await shot('chart')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
