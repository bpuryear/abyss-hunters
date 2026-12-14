import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(45000)
  const shot=name=>p.screenshot({path:'results/rt-'+name+'.png'})
  const click=a=>p.locator('[data-act='+a+']:visible').first().click()
  const rate=n=>p.click('[data-rate="'+n+'"]')
  const front=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.line.1')))
  const wait=selector=>p.waitForSelector(selector)
  await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
  await shot('title')
  await click('campaign')
  await shot('orders')
  let saved=false
  for(let turn=1;turn<=12;turn++){
    const c=await front()
    if(c.result)break
    const idx=c.front.findIndex(v=>v===0)
    if(c.ammo<3||c.systems?.water>0){await click('refit');continue}
    await p.click(idx<0?'button.threat':'button[data-sector="'+idx+'"]')
    await click('fire')
    if(!saved){
      await click('menu');await click('save')
      assert.match(await p.innerText('#panel'),/Patrol saved/)
      await p.reload()
      await click('resume')
      saved=true
      assert.match(await p.innerText('[data-act=fire]'),/in water/)
      await shot('pending')
      if(process.env.SEA){
        await click('external')
        await click('foeCam')
        await click('inset')
        await wait('#report:text("hit")')
        await shot('breach')
        await click('fire')
        await wait('#battle.leaking')
        await shot('leak')
        await click('repair')
        await click('ownCam')
        await shot('own')
        await click('chart')
        assert.deepEqual(errors,[])
        console.log('Exterior camera controls, crew reports and repairs passed')
        break
      }
    }
    await rate(32)
    for(let i=0;i<100;i++){
      if(await p.isVisible('#panel[open]'))break
      if(await p.isVisible('#battle.leaking')&&!await p.isVisible('#phase:text("sinking")')&&await p.isEnabled('[data-act=repair]')){
        if(turn===1)await shot('damage')
        await click('repair')
      }
      if(await p.isEnabled('[data-act=fire]'))await click('fire')
      assert.doesNotMatch(await p.innerText('#hint'),/PAUSED/)
      if(await p.isVisible('#phase:text("sinking")'))break
      await p.waitForTimeout(80)
    }
    await wait('#panel[open]')
    console.log(turn,(await p.innerText('#panel')).replaceAll('\n',' '))
    await shot('result')
    await click('returnLine')
    if((await front()).result)break
    assert.equal((await front()).turn,turn+1)
  }
  if(!process.env.SEA){
    await shot('end')
    assert.ok(saved)
    assert.ok((await front()).result)
    console.log(await front())
    await p.reload()
    await click('campaign')
    assert.match(await p.innerText('#panel'),/Campaign (won|lost)/)
    assert.deepEqual(errors,[])
  }
}finally{await browser.close()}
