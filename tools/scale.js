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
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.locator('[data-act='+a+']:visible').last().click()
 const shot=name=>p.screenshot({path:'results/scale-'+name+'.png'})
 await click('periods')
 await click('inspectHull')
 await p.waitForSelector('.study-mark:text("m ×")')
 await p.click('.study-tools button:text("Compare")')
 await p.waitForTimeout(350)
 await shot('museum')
 await click('inspectHull')
 await click('enterPeriod')
 await p.click('[data-job="0"]')
 await click('pause')
 for(const mode of ['coast','hulls','local']){
   await click(mode)
   await shot(mode)
 }
 await click('fire')
 await click('nextEvent')
 await p.waitForSelector('[data-act=pause].active')
 console.log('First stop',await p.innerText('#clock'),await p.innerText('#hint'))
 assert.match(await p.innerText('#clock'),/^00:18/)
 assert.match(await p.innerText('#hint'),/Damaged/)
 await shot('event')
 await click('external')
 await p.waitForSelector('#sea:visible')
 await click('inset')
 await click('common')
 for(const id of ['C06','C05']){
   await p.click('[data-unit='+id+']')
   await p.waitForTimeout(1200)
   console.log(id,await p.innerText('#watch'))
   await shot(id)
 }
 assert.equal(await p.getAttribute('[data-act=common]','aria-pressed'),'true')
 await click('common')
 await click('chart')
 await p.setViewportSize({width:1920,height:810})
 await click('coast')
 await shot('wide')
 assert.deepEqual(errors,[])
 console.log('Scale views passed')
}finally{await browser.close()}
