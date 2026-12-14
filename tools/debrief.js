import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/end27')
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
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await p.waitForSelector('[data-act=pause].active')
  await capture('start')
  let warned=false
  for(let i=0;i<32;i++){
    const time=await p.innerText('#clock')
    const bilge=await p.innerText('#bilge')
    console.log(time,bilge,await p.innerText('#hint'))
    if(time.startsWith('03:31')){
      await capture('hud')
      assert.match(bilge,/\d+%/)
      assert.match(bilge,/breach/i)
      const fits=await p.evaluate(()=>{
        const bottom=document.querySelector('aside').getBoundingClientRect().bottom
        return ['#priority','#cutaway svg'].every(selector=>document.querySelector(selector).getBoundingClientRect().bottom<=bottom+1)
      })
      assert.ok(fits,'Chart crew controls or hull diagram clipped')
      warned=true
    }
    await click('nextEvent')
    await p.waitForFunction(t=>document.querySelector('dialog[open]')||
      (document.querySelector('[data-act=pause].active')&&document.querySelector('#clock').innerText!==t),time)
    if(await p.isVisible('dialog[open]'))break
  }
  assert.ok(warned,'Missed the 03:31 breach warning')
  const slider=p.locator('#reviewTime')
  const panel=p.locator('#panel')
  await slider.waitFor({state:'visible'})
  assert.equal(await slider.getAttribute('type'),'range')
  assert.equal(await slider.getAttribute('max'),'243')
  const reason=(await p.innerText('#reason')).trim()
  assert.ok(reason,'Missing outcome explanation')
  console.log(await panel.innerText())
  const selected=async (seconds,label)=>{
    assert.equal(await slider.inputValue(),String(seconds))
    assert.ok((await p.innerText('#reviewReadout')).includes(label),'Expected review at '+label)
    assert.ok(await p.isVisible('svg#reviewChart,#reviewChart svg'),'Missing review chart')
    assert.equal((await p.innerText('#reason')).trim(),reason,'Scrubbing altered the final explanation')
    const fits=await panel.evaluate(el=>{
      const box=el.getBoundingClientRect()
      return el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1&&
        box.top>=0&&box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight
    })
    assert.ok(fits,'Debrief overflow at '+label)
  }
  await capture('ending')
  await selected(243,'04:03')
  await p.click('[data-review=previous]')
  await selected(159,'02:39')
  await capture('previous')
  await slider.press('ArrowLeft')
  await selected(158,'02:38')
  await slider.press('ArrowRight')
  await selected(159,'02:39')
  await slider.press('End')
  await selected(243,'04:03')

  await click('replay')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  assert.ok(await slider.isHidden(),'Debrief still visible on replay')
  assert.match(await p.innerText('#clock'),/^00:/)
  assert.match(await p.innerText('#bilge'),/0%.*dry/i)
  assert.deepEqual(errors,[])
  console.log('Breach warning, incident navigation, keyboard controls, panel fit and replay passed',build,out)
}finally{await browser.close()}
