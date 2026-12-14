import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(16000)
  const shot=name=>p.screenshot({path:'results/north-'+name+'.png'})
  const click=a=>p.locator('[data-act='+a+']:visible').first().click()
  const fast=()=>p.click('[data-rate="32"]')
  const wait=()=>p.waitForSelector('#panel[open],#hint:text("PAUSED")')
  const front=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.line.1')))
  await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
  await shot('title')
  await click('campaign')
  await shot('orders')
  let saved=false
  for(let turn=1;turn<=12;turn++){
    const c=await front()
    if(c.result)break
    const idx=c.front.findIndex(v=>v===0)
    if(c.hull<60||c.ammo<2){await click('refit');continue}
    await p.click(idx<0?'button.threat':'button[data-sector="'+idx+'"]')
    await fast()
    await wait()
    await click('course')
    for(let i=0;i<12;i++){
      if(await p.isVisible('#panel[open]'))break
      const pending=await p.isVisible('[data-move=commit]')
      const choice=pending?'commit':'torpedo'
      await p.click('[data-move='+choice+']')
      if(pending&&!saved){
        await shot('commit')
        const report=await p.innerText('#report')
        await click('menu');await click('save')
        assert.match(await p.innerText('#panel'),/Patrol saved/)
        await p.reload()
        await click('resume')
        saved=true
        assert.equal(await p.innerText('#report'),report)
        assert.equal(await p.getAttribute('[data-move=commit]','aria-pressed'),'true')
        await fast()
      }else await click('pause')
      await wait()
    }
    console.log(turn,(await p.innerText('#panel')).replaceAll('\n',' '))
    await shot('result')
    await click('returnLine')
    if((await front()).result)break
    assert.equal((await front()).turn,turn+1)
  }
  await shot('end')
  assert.ok(saved)
  assert.ok((await front()).result)
  console.log(await front())
  await p.reload()
  await click('campaign')
  assert.match(await p.innerText('#panel'),/Campaign (won|lost)/)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
