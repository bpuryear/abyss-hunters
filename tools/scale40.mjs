// Run from repository root with BUILD=dist/Abyss.html OUT=/tmp/scale-before39 node tools/scale40.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/scale40')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const capture=name=>p.screenshot({path:resolve(out,name+'.png')})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await capture('menu')
  await click('planner')
  await p.waitForSelector('#planner')
  await capture('plan')
  await click('close')
  await p.locator('[data-act=ocean]:visible').evaluate(button=>{button.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('[data-act=pause].active')
  const stamp=await p.innerText('#clock')
  assert.match(stamp,/^00:00/)
  for(const view of ['external','chart']){
    if(view==='chart')await click('chart')
    await p.mouse.move(3,3)
    await p.evaluate(async()=>{
      await document.fonts.ready
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)
    })
    assert.equal(await p.innerText('#clock'),stamp)
    assert.equal(await p.isVisible('#sea'),view==='external')
    await capture(view)
    console.log(view, stamp)
  }
  await p.reload()
  await click('planner')
  await p.fill('#encounterNumber','8')
  await p.locator('[data-act=launchPlan]').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await click('course')
  assert.equal(await p.innerText('#eta'),'ETA 14:20')
  assert.match(await p.innerText('#plotNotice'),/Transit during hold · clears 15:43/)
  await capture('late')
  await click('menu')
  await click('saveBattle')
  await p.waitForFunction(()=>document.querySelector('#panel h2')?.innerText==='Battle saved')
  await p.reload()
  await click('continueBattle')
  await p.waitForSelector('[data-act=pause].active')
  assert.equal(await p.innerText('#eta'),'ETA 14:20')
  assert.ok(await p.isVisible('#plotNotice'))
  await capture('restored')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
