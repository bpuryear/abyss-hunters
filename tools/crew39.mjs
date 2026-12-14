// Run from repository root with BUILD=dist/Abyss.html OUT=/tmp/before39 node tools/crew39.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/crew39')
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
  await click('planner')
  if(await p.locator('[data-size=drill]').count())await p.click('[data-size=drill]')
  await p.fill('#encounterNumber','97')
  await p.click('[data-watch="1"]')
  assert.equal(await p.getAttribute('[data-route=north]','aria-pressed'),'true')
  await click('launchPlan')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await click('nextEvent')
  await p.waitForFunction(()=>document.querySelector('[data-act=pause].active')&&document.querySelector('#clock').innerText.startsWith('01:37'))
  const ready=deck=>p.waitForSelector('#damageSheet[data-ready=true][data-deck='+deck+']')
  const snap=async(deck,name)=>{
    await ready(deck)
    await p.mouse.move(40,350)
    await p.evaluate(async()=>{
      await document.fonts.ready
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)
    })
    const text=await p.innerText('#damageSheet')
    console.log(name,text.slice(0,375))
    assert.match(text,/01:37/)
    assert.match(text,/Paused/i)
    assert.ok(await p.isVisible('.cutawayScene canvas'))
    await capture(name)
    return text
  }
  await click('supportDeck')
  await ready('support')
  await p.click('[data-support="1"]')
  assert.equal(await p.getAttribute('[data-support="1"]','aria-pressed'),'true')
  assert.match(await snap('support','support'),/Assigned/i)
  await p.click('button[data-deck=main]')
  await ready('main')
  await p.click('[data-detail="1"]')
  await click('damage')
  assert.match(await snap('main','main'),/repair.*60s/i)
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
