// Run node tools/reward38.mjs from the project root after npm run offline.
// Exercise Echo through the UI. Set MISS=1 to skip all three sweeps.
// Check the rendered controls in both views and retain the camera frames for review.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/reward38')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const errors=[]
const miss=process.env.MISS==='1'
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
  await page.evaluate(()=>{
    const box=document.querySelector('#wakeRun')
    const listener=new MutationObserver(()=>{
      if(!box.hidden)return
      listener.disconnect()
      document.querySelector('[data-act=pause]').click()
    })
    listener.observe(box,{attributes:true,attributeFilter:['hidden']})
  })
  const t0=Date.now()
  for(let i=0;!miss&&i<3;i++){
    await page.waitForFunction(()=>document.querySelector('[data-act=beat].ready')!==null||document.querySelector('#wakeRun').hidden)
    if(await run.isHidden())break
    const now=await time()
    await page.keyboard.press('f')
    console.log('F',now,Date.now()-t0,await page.innerText('#notes'))
    if(i===1)await capture('middle')
  }
  await run.waitFor({state:'hidden'})
  await paused.waitFor()
  await capture('end')
  assert.equal(await time(),'00:18')
  assert.match(await page.innerText('#eventStrip'),miss?/0\/3.*Lost contact[\s\S]*Miss/i:/3\/3.*Full lock/i)
  assert.match(await page.innerText('#wakeResult'),miss?/Petrel.*Lost contact/:/Petrel.*Full lock/)
  await click('chart')
  assert.ok(await page.isHidden('#wakeResult'))
  await capture('chart')
  await click('damage')
  await page.waitForSelector('#damageSheet[data-ready=true]')
  await capture('sheet')
  assert.match(await page.innerText('#damageSheet'),/2 kits left/i)
  assert.deepEqual(errors,[])
  console.log(miss?'Miss recorded':'Full lock recorded','with unchanged crew supplies')
}finally{await browser.close()}
