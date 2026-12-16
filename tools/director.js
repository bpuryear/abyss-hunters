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
 await click('settings')
 await p.selectOption('#quality','economy')
 await click('close')
 for(const mode of ['auto','manual','chart']){
   if(mode==='manual'){
     await click('settings')
     await p.uncheck('#followHits')
     await click('close')
     await p.reload()
     await click('settings')
     assert(!await p.isChecked('#followHits'))
     await click('close')
   }
   if(mode==='chart'){
     await click('settings')
     await p.check('#followHits')
     await click('close')
   }
   await p.click('#campaignMenu')
   await click('campaign')
   await p.click('button[data-pick="0"]')
   await p.click('button[data-sector="0"]')
   assert(await p.isHidden(".damage-panel .integrity"))
   assert.match(await p.innerText(".damage-panel"),/SABLE · HULL/i)
   await click('pause')
   if(mode!=='chart'){
     await click('external')
     await p.waitForSelector('#watch:visible')
     await click('inset')
   }
   await click('fire')
   // Hold the first presented frame after each change for inspection.
   await p.evaluate(()=>{
     const report=document.querySelector('#report')
     let prior=''
     new MutationObserver(()=>{
       if(report.textContent===prior||!report.textContent.includes(' hit.'))return
       prior=report.textContent
       document.querySelector('[data-act=pause]').click()
     }).observe(report,{childList:true})
   })
   for(const subject of mode==='auto'?['Gannet','Sable']:['Gannet']){
     await p.click('[data-rate="32"]')
     await click('pause')
     await p.waitForFunction(name=>document.querySelector('#report').textContent.includes(name+' hit.')&&document.querySelector('#hint').textContent.includes('PAUSED'),subject)
     const rate=await p.innerText('.rates .active')
     const watch=await p.innerText('#watch')
     console.log(mode,await p.innerText('#clock'),rate,watch.replaceAll('\n',' '),await p.innerText('#report'))
     assert.equal(rate,mode==='auto'?'1×':'32×')
     if(mode==='auto'){
       assert.match(watch.toLowerCase(),new RegExp('watching '+subject.toLowerCase()))
       assert.match(watch,subject==='Sable'?/Leaking/i:/Flooding/i)
       await p.screenshot({path:'results/event-'+subject+'.png'})
     }else if(mode==='manual')assert.match(watch.toLowerCase(),/watching sable/)
     else assert(await p.isHidden('#watch'))
   }
   await p.reload()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
