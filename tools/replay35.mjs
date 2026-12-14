import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/replay35')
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
  await capture('plan')
  const event=async()=>{
    const t=await p.innerText('#clock')
    await click('nextEvent')
    await p.waitForFunction(t=>document.querySelector('dialog[open]')||(document.querySelector('[data-act=pause].active')&&document.querySelector('#clock').innerText!==t),t)
    console.log(await p.innerText('#clock'),await p.innerText('#hint'))
  }
  const check=async name=>{
    await click(name)
    await p.waitForSelector('#sea:visible')
    await click('pause')
    await click('chart')
    for(let i=0;i<5&&!(await p.isVisible('#crewCall'));i++)await event()
    const stamp=await p.innerText('#clock')
    await capture(name+'-chart')
    await p.keyboard.press('Shift+d')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await capture(name+'-support')
    const text=await p.innerText('#damageSheet')
    console.log(text.slice(0,330))
    assert.match(text,/1 kit left/i)
    assert.match(text,/90s left/i)
    await click('close')
    return stamp
  }
  const first=await check('launchPlan')
  for(let i=0;i<20&&!await p.isVisible('dialog[open]');i++)await event()
  console.log(await p.innerText('#panel'))
  await capture('debrief')
  assert.equal(await check('replay'),first)
  await click('menu')
  console.log(await p.innerText('#panel'))
  assert.match(await p.innerText('#panel'),/Encounter 97/)
  await click('restart')
  assert.equal(await check('replay'),first)
  assert.deepEqual(errors,[])
  console.log('PASS replay and restart')
}finally{await browser.close()}
