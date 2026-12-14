import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const sheet=p.locator('#damageSheet')
  const room=i=>sheet.locator('[data-room="'+i+'"]')
  const relief=sheet.locator('[data-support="1"]')
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.screenshot({path:'results/support-'+name+'.png'})
    const fits=await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&
      el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().bottom<=innerHeight)
    assert.ok(fits,'Damage panel overflows at '+name)
  }
  const chart=async()=>{
    await p.waitForSelector('#sea:visible')
    await click('pause')
    await click('chart')
    await p.waitForSelector('[data-act=pause].active')
  }
  const advance=async target=>{
    for(let i=0;i<8&&await clock()<target;i++){
      const before=await clock()
      await click('nextEvent')
      await p.waitForSelector('[data-act=pause].active')
      assert.ok(await clock()>before,'Next event did not advance the clock')
      console.log(await clock(),await p.innerText('#bilge'))
    }
    assert.equal(await clock(),target)
  }
  const open=async()=>{
    await p.keyboard.press('d')
    await p.waitForSelector('#damageSheet[data-ready=true]')
  }
  const support=async()=>{
    await sheet.locator('button[data-deck=support]').click()
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    assert.match(await room(1).innerText(),/Quarters/i)
  }
  const pickCenter=async()=>{
    assert.equal(await room(-1).getAttribute('aria-pressed'),'true')
    await sheet.locator('.cutawayScene canvas').click()
    assert.equal(await room(1).getAttribute('aria-pressed'),'true')
    await room(-1).click()
  }

  await click('single')
  await chart()
  await advance('01:15')
  assert.ok(await p.isHidden('#repairEffect'))
  assert.match(await p.innerText('#crewCost'),/restore normal turns/)
  await open()
  assert.match(await room(1).innerText(),/Helm/i)
  await pickCenter()
  await support()
  await pickCenter()
  await capture('overview')
  assert.ok(await relief.isEnabled())
  await relief.click()
  assert.ok(await sheet.isVisible())
  assert.ok(await relief.isDisabled())
  assert.equal(await relief.getAttribute('aria-pressed'),'true')
  assert.match(await room(1).innerText(),/Assigned/i)
  await capture('working')
  assert.equal(await clock(),'01:15')
  await click('close')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  await advance('01:30')
  await open()
  await support()
  await capture('complete')
  assert.ok(await relief.isDisabled())
  assert.match(await room(1).innerText(),/Helm leaking · 0% water · Done/i)
  assert.match(await sheet.innerText(),/45s left/i)
  await click('close')

  await advance('02:39')
  await open()
  await click('sheetClock')
  await p.waitForFunction(()=>[1,2].every(i=>
    /% water/i.test(document.querySelector('[data-room="'+i+'"]').innerText)))
  await click('sheetClock')
  const wet=[]
  for(const i of [1,2])wet.push((await room(i).innerText()).match(/\d+% water/i)[0])
  console.log(await clock(),await room(1).innerText(),await room(2).innerText())
  await capture('wet')
  await support()
  for(const i of [1,2])assert.ok((await room(i).innerText()).includes(wet[i-1]))
  await capture('wet-deck')
  await click('close')

  await click('menu')
  await click('restart')
  await click('replay')
  await chart()
  await advance('01:15')
  await open()
  await support()
  assert.ok(await relief.isEnabled(),'Replay retained the spent Quarters job')
  assert.match(await sheet.innerText(),/60s left/i)
  assert.deepEqual(errors,[])
  console.log('Deck picking, paused assignment, completion, simultaneous flooding and replay passed')
}finally{await browser.close()}
