// Run node tools/wake38.mjs from the project root after npm run offline.
// A resumed clock alone cannot prove the timing panel survived a checkpoint.
// Check the rendered controls in both views and retain the camera frames for review.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/wake38')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.stack||e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>page.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const time=async()=>(await page.innerText('#clock')).slice(0,5)
  const paused=page.locator('[data-act=pause].active')
  const run=page.locator('#wakeRun')
  const capture=async name=>{
    await page.screenshot({path:resolve(out,name+'.png')})
    console.log(name,await time(),await run.isVisible()?(await run.innerText()).replaceAll('\n',' '):'')
  }
  async function heldRun(target){
    await paused.waitFor()
    await page.locator('#sea').waitFor()
    await run.waitFor()
    await action('beat').waitFor()
    assert.ok(await action('beat').isDisabled(),'Timing button enabled while paused')
    assert.equal(await time(),target)
  }
  await page.goto(url)
  await action('single').waitFor()
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  // Start and pause using the ordinary UI in one task to avoid startup drift.
  await action('single').evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await paused.waitFor()
  await page.locator('#sea').waitFor()
  assert.equal(await time(),'00:00')
  await click('loadout')
  const panel=page.locator('#wakePanel')
  await panel.waitFor()
  await capture('cards')
  await panel.locator('[data-card="1"]').click()
  await panel.waitFor({state:'hidden'})
  await click('fire')
  await heldRun('00:00')
  await page.mouse.move(10,52)
  await capture('paused')
  await click('pause')
  await paused.waitFor({state:'hidden'})
  await page.waitForFunction(()=>document.querySelector('#clock').innerText.slice(0,5)>='00:02')
  assert.ok(await run.isVisible()&&await page.isVisible('#sea'),'Expected live camera and timing panel')
  await capture('live')
  await click('pause')
  await paused.waitFor()
  const saved=await time()
  await heldRun(saved)
  // Cross a full displayed second while the browser continues to render.
  await page.waitForTimeout(1300)
  await heldRun(saved)
  await capture('held')
  await click('menu')
  await click('saveBattle')
  await page.waitForFunction(()=>document.querySelector('#panel h2')?.innerText==='Battle saved')
  await page.reload()
  await click('continueBattle')
  await paused.waitFor()
  assert.ok(await page.isVisible('#map')&&await page.isHidden('#sea'),'Expected paused chart on resume')
  assert.equal(await time(),saved)
  await capture('chart')
  await click('external')
  await heldRun(saved)
  await capture('restored')
  assert.deepEqual(errors,[])
  console.log('PASS paused clock and restored wake run',saved,build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'errors.json'),JSON.stringify(errors,null,2))
}
