// Run from repository root with BUILD=dist/Abyss.html OUT=results/passage40 node tools/passage40.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/passage40')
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
  await p.locator('[data-act=ocean]:visible').evaluate(button=>{button.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('[data-act=pause].active')
  const log=async name=>{
    console.log(name,await p.innerText('#clock'),await p.innerText('#hint'),await p.innerText('#eta'),await p.innerText('#bilge'))
    await capture(name)
  }
  const paused=()=>p.waitForSelector('[data-act=pause].active')
  await paused()
  await click('chart')
  await click('course')
  await log('guided')
  await click('fire')
  await p.click('[data-rate="32"]')
  await click('pause')
  await p.waitForSelector('[data-act=fire]:visible:enabled')
  await click('fire')
  await paused()
  await log('incident')
  assert.match(await p.innerText('#clock'),/^06:15/)
  await click('patch')
  await log('patch')
  assert.equal(await p.getAttribute('[data-rate].active','data-rate'),'1')
  await p.click('[data-rate="32"]')
  await click('pause')
  await p.waitForFunction(()=>document.querySelector('[data-act=pause].active')&&document.querySelector('#clock').textContent.startsWith('06:45'))
  await log('repaired')
  await click('pause')
  await p.waitForSelector('dialog[open]')
  await capture('result')
  console.log(await p.innerText('#panel'))
  assert.match(await p.innerText('#panel'),/Passage cleared/)
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
