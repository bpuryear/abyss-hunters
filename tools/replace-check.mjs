// BUILD=../Abyss-Review.html OUT=results/replace-before node tools/replace-check.mjs --baseline
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const build=process.env.BUILD||'dist/Abyss.html'
const out=process.env.OUT||'results/replace-check'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)},offline:true})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const click=name=>page.locator('[data-act='+name+']:visible').click()
  const slot=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
    .filter(([key])=>key.startsWith('abyss.single.1'))))
  async function launch(long){
    await click('planner')
    await page.fill('#encounterNumber','7')
    await page.locator('#encounterNumber').blur()
    if(long)await page.click('#longPatrol')
    assert.equal(await page.getAttribute('#longPatrol','aria-pressed'),String(long))
    await click('launchPlan')
    await page.waitForSelector('[data-act=pause]:visible')
    if(!await page.isVisible('[data-act=pause].active'))await page.keyboard.press('Space')
    await page.waitForSelector('[data-act=pause].active')
    assert.match(await page.textContent('#rangeGoal'),/East exit/)
    if(long){
      await page.keyboard.press('q')
      if(await page.isVisible('[data-act=confirmPassage]'))await click('confirmPassage')
      assert.match(await page.textContent('#rangeGoal'),/West exit/)
    }
    await page.keyboard.press('Escape')
    await click('saveBattle')
  }
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await page.goto(url)
  await launch(false)
  await page.locator('#panel h2').filter({hasText:'Battle saved'}).waitFor()
  const saved=await slot()
  assert.equal(JSON.parse(saved['abyss.single.1'])[1],7)
  await page.reload()
  await launch(true)
  await page.waitForSelector('[data-act=replaceBattle]')
  const panel=page.locator('#panel')
  const report={build,viewport:page.viewportSize(),dialog:await panel.innerText(),buttons:await panel.locator('button:visible').allInnerTexts(),
    focus:await panel.locator(':focus').innerText(),errors}
  await page.screenshot({path:out+'/replace.png'})
  for(const button of await panel.locator('button:visible').all()){
    const box=await button.boundingBox()
    assert.ok(box.y>=0&&box.y+box.height<=report.viewport.height)
  }
  assert.equal(report.focus.trim().toLowerCase(),'cancel')
  await page.keyboard.press('Enter')
  await panel.waitFor({state:'hidden'})
  assert.deepEqual(await slot(),saved)
  report.cancelPreservedSave=true
  await page.reload()
  await click('continueBattle')
  await page.waitForSelector('[data-act=pause].active')
  report.restored=await page.textContent('#rangeGoal')
  assert.match(report.restored,/East exit/)
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report)
  assert.deepEqual(errors,[])
  if(!process.argv.includes('--baseline')){
    const [savedText,currentText]=report.dialog.split(/current battle/i)
    assert.match(savedText,/Open ocean/i)
    assert.match(savedText,/East exit/i)
    assert.match(currentText,/Long patrol/i)
    assert.match(currentText,/West exit/i)
  }
}finally{
  await browser.close()
}
