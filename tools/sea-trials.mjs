import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {navalRegister,waveTwo} from '../naval-register.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const seed=process.env.SEED||'5'
const out=process.env.OUT||'results/sea-trials'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const viewport=process.env.COMPACT==='1'?{width:960,height:600}:{width:1440,height:900}
  const page=await browser.newPage({viewport,offline:true})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  const url='http://localhost/Abyss.html'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await page.clock.install({time:now})
  await page.goto(url)
  await page.clock.pauseAt(new Date(+now+20000))
  const click=text=>page.getByText(text,{exact:true}).last().click()
  for(const ship of navalRegister){
    const id=ship.model
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    await page.click('#newPatrol')
    await page.click('[data-act=planner]')
    await page.click('[data-mission=drill]')
    await page.selectOption('#transitHull','transit-'+id)
    assert.equal(await page.textContent('#planFacts'),'Sable · '+ship.year)
    await page.click('#advancedPlan')
    await page.fill('#encounterNumber',seed)
    await page.click('#advancedPlan')
    const shot=async tag=>{
     await page.mouse.move(2,2)
     await page.clock.fastForward(1200)
     await page.screenshot({path:out+'/'+id+'-'+tag+'.jpg',quality:90})
    }
    if(id==='losangeles'||id==='gaa')await shot('setup')
    await page.click('[data-act=launchPlan]')
    await page.locator('[data-act=pause]:visible').click()
    await page.clock.fastForward(100)
    await page.click('#stationsToggle')
    await click('Contacts')
    const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.equal(await row.count(),1)
    assert.ok((await row.innerText()).toLowerCase().includes(ship.name.toLowerCase()))
    await row.click()
    if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
    await shot('start')
    console.log(id,await page.textContent('#watch'))
    assert.ok((await page.textContent('#watch')).includes('Length '+ship.length+' m'))
    await page.locator('[data-act=pause]:visible').click()
    await page.clock.fastForward(1000)
    await shot('moving')
    assert.doesNotMatch(await page.innerText('#clock'),/^00:00/)
    await page.locator('[data-act=pause]:visible').click()
    await page.keyboard.press('p')
    await page.selectOption('#orbit','beam')
    await shot('beam')
    await page.selectOption('#orbit','quarter')
    await shot('quarter')
    if(waveTwo.includes(ship)){
      await page.selectOption('#orbit','pennant')
      await shot('pennant')
    }
    assert.equal(await page.locator('#detailAngle').evaluate(o=>o.hidden),false)
    await page.selectOption('#orbit','detail')
    await shot('detail')
    await page.click('[data-act=keepPhoto]')
    await page.locator('[data-act=pause]:visible').click()
    // The watch caps an accelerated frame at one second. Advance separately
    // to inspect the full rise of the hose saddle in the same player camera.
    const high=process.env.HOIST_CHECK==='1'&&id==='kaiser'
    if(high){
      for(let i=0;i<6&&!/^00:06/.test(await page.innerText('#clock'));i++)await page.clock.fastForward(1000)
    }else await page.clock.fastForward(1200)
    await page.locator('[data-act=pause]:visible').click()
    if(high){
      const time=await page.innerText('#clock')
      console.log('Hoist check',time)
      assert.match(time,/^00:06/)
    }
    await page.keyboard.press('p')
    await page.selectOption('#orbit','detail')
    await shot(high?'hoist':'flutter')
    assert.notDeepEqual(await readFile(out+'/'+id+'-detail.jpg'),await readFile(out+'/'+id+(high?'-hoist.jpg':'-flutter.jpg')))
    if(process.env.LOOP_CHECK==='1'){
      // Return to the same player camera at each quarter of a deck loop.
      // The game caps each simulated step, so advance one second at a time.
      // Helsinki’s three-second wash would alias at every quarter.
      for(const seconds of (id==='helsinki'?[3,4,5,6,9,12]:[3,6,9,12])){
        const target='00:'+String(seconds).padStart(2,'0')
        if((await page.innerText('#clock')).slice(0,5)>target)continue
        await page.click('[data-act=keepPhoto]')
        await page.locator('[data-act=pause]:visible').click()
        for(let step=0;step<4&&!(await page.innerText('#clock')).startsWith(target);step++){
          await page.clock.fastForward(1000)
        }
        await page.locator('[data-act=pause]:visible').click()
        assert.equal((await page.innerText('#clock')).slice(0,5),target,id)
        await page.keyboard.press('p')
        await page.selectOption('#orbit','detail')
        await shot('loop-'+seconds)
      }
    }
    await page.keyboard.press('Escape')
    if(process.env.HOME_CHECK==='1'){
      await page.keyboard.press('Home')
      await shot('home')
      assert.doesNotMatch(await page.textContent('#watch'),/Observing AI/)
    }
    await page.keyboard.press('v')
    await page.locator('#map:visible').waitFor()
    assert.deepEqual(errors,[])
    await page.keyboard.press('Escape')
    await click('Leave')
    await click('Leave without saving')
    await page.locator('#newPatrol:visible').waitFor()
    assert.deepEqual(errors,[])
  }
  await page.close()
}finally{await browser.close()}
