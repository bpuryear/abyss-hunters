// Match the archived 0.7 exterior encounter at 1280 × 800 and 00:30.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.click('[data-act='+a+']:visible')
 await p.click('#campaignMenu')
 await click('campaign')
 await p.click('button[data-pick="0"]')
 await p.click('button[data-sector="0"]')
 await click('pause')
 await click('fire')
 await click('external')
 await p.waitForSelector('#watch:visible')
 await click('inset')
 await p.click('[data-rate="32"]')
 await p.evaluate(()=>{
   const clock=document.querySelector('#clock')
   const observer=new MutationObserver(()=>{
     if(!clock.textContent.startsWith('00:30'))return
     observer.disconnect()
     window.atThirty=true
     document.querySelector('[data-act=pause]').click()
   })
   observer.observe(clock,{childList:true})
 })
 await click('pause')
 await p.waitForFunction(()=>window.atThirty,undefined,{timeout:90000})
 assert.match(await p.innerText('#watch'),/GANNET\s+Flooding/)
 assert.equal(await p.innerText('.rates .active'),'1×')
 await p.screenshot({path:'results/after-event.png'})
 console.log(await p.innerText('#clock'),await p.innerText('#watch'),await p.innerText('#wet'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
