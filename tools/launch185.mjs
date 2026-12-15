import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',r=>r.request().url()==='http://localhost/play'
    ?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto('http://localhost/play')
  await page.click('[data-act=planner]')
  await page.fill('#encounterNumber','1987')
  await page.locator('#encounterNumber').blur()
  await page.click('[data-route=outer]')
  assert.equal(await page.getAttribute('[data-route=outer]','aria-pressed'),'true')
  assert.equal(await page.locator('[data-helm=auto]:visible:enabled').count(),0)
  await page.click('[data-act=launchPlan]')
  await page.waitForSelector('#sea:visible')
  if(!await page.isVisible('[data-act=pause].active'))await page.keyboard.press('Space')
  await page.waitForSelector('[data-act=pause].active')
  assert.match(await page.textContent('#rangeGoal'),/West exit/i)
  const orders=async()=>{
    assert.match(await page.textContent('#helmMode'),/Sable · Manual helm/i)
    return Promise.all(['heading','speed','depth'].map(async key=>Number(await page.inputValue('#'+key))))
  }
  const initial=await orders()
  assert.deepEqual(initial,[36,9,38])
  await page.click('[aria-label="Increase heading"]')
  assert.deepEqual(await orders(),[37,9,38])
  await page.click('[aria-label="Decrease speed"]')
  assert.deepEqual(await orders(),[37,8,38])
  await page.click('[aria-label="Increase depth"]')
  const changed=await orders()
  assert.deepEqual(changed,[37,8,39])
  await page.click('[data-act=pause]:visible')
  await page.waitForFunction(()=>document.querySelector('#depthVal').textContent==='39 m')
  assert.deepEqual(await orders(),changed)
  assert.deepEqual(errors,[])
  console.log({sha256:createHash('sha256').update(body).digest('hex'),exit:'West',initial,changed,errors})
}finally{
  await browser.close()
}
