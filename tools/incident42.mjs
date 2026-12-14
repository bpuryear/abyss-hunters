// Run from repository root with BUILD=dist/Abyss.html OUT=results/incident42 node tools/incident42.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/incident42')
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
  const snap=async name=>{await p.mouse.move(6,10);await p.waitForTimeout(500);await p.screenshot({path:resolve(out,name+'.png')})}
  await p.locator('[data-act=ocean]').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await click('chart')
  const inspect=p.locator('#inspectConvoy')
  const clock=async()=>(await p.innerText('#clock')).slice(0,5)
  async function checkStopped(){
    assert.equal(await clock(),'02:12','Expected the first Bergen incident for seed 1987')
    assert.ok(await p.isVisible('[data-act=pause].active'),'Expected a paused clock')
    assert.equal(await p.getAttribute('[data-rate].active','data-rate'),'1')
    assert.equal(await p.innerText('[data-act=nextEvent]'),'Next event')
  }
  assert.equal(await clock(),'00:00')
  assert.ok(await inspect.isHidden(),'No incident at departure')
  await click('nextEvent')
  await p.waitForFunction(()=>document.querySelector('[data-act=pause].active')&&
    !document.querySelector('#clock').innerText.startsWith('00:00'))
  await snap('incident')
  await checkStopped()
  await inspect.waitFor({state:'visible'})
  console.log('Stopped at',await clock(),await inspect.innerText())
  await inspect.click()
  const selected=p.locator('[data-member=G2][aria-pressed=true]:visible')
  await selected.waitFor()
  await p.waitForSelector('#sea:visible')
  await snap('bergen')
  assert.match(await selected.innerText(),/Bergen\s+Engine trouble/i)
  assert.match(await p.innerText('#watch'),/Watching Bergen\s+Engine trouble/i)
  await p.waitForTimeout(1200)
  await checkStopped()
  assert.deepEqual(errors,[])
  console.log('PASS · Next event paused at 1× and inspection opened Bergen at the same time')
}finally{await browser.close()}
