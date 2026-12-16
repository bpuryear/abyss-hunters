import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.click('[data-act='+a+']:visible')
 const unit=id=>p.click('[data-unit='+id+']')
 const shot=name=>p.screenshot({path:'results/bw-'+name+'.png'})
 await p.click('#campaignMenu')
 await click('theatre')
 await shot('board')
 for(let i of process.env.SEA?[2]:[0,1,2]){
   await p.click('[data-pick="'+i+'"]')
   await p.click('[data-job="'+i+'"]')
   await click('pause')
   await shot('chart'+i)
   if(process.env.SEA){
     await click('external')
     await p.waitForSelector('#sea:visible')
     await click('inset')
     for(const id of ['C05','C06','C07']){
       await unit(id)
       await p.waitForTimeout(900)
       await shot(id)
       console.log(id,await p.innerText('#watch'))
     }
     await click('chart')
     await click('fire')
     await p.click('[data-rate="16"]')
     await click('pause')
     await p.waitForSelector('[data-unit=C07] small:text("Offline")')
     await click('pause')
     await click('external')
     await p.waitForSelector('#sea:visible')
     await unit('C07')
     await shot('disabled')
     break
   }
   await click('course')
   await click('fire')
   if(i===0){
     await unit('C06')
     await click('menu');await click('saveLoad');await click('save')
     assert.match(await p.innerText('#panel'),/Patrol saved/)
     await p.reload();await click('resume')
     await click('pause')
     assert.match(await p.innerText('[data-act=fire]'),/Petrel/)
     await unit('C04')
   }
   await p.click('[data-rate="16"]')
   await click('pause')
   if(i<2){
     await p.waitForSelector('[data-act=fire]:enabled')
     await click('fire')
   }
   await p.waitForSelector('dialog[open]')
   console.log(i,await p.innerText('#panel'))
   assert.match(await p.innerText('#panel'),/Patrol successful/)
   await shot('result'+i)
   await click('theatre')
   if(i<2){
     await click('refitTheatre')
     await p.reload()
     await p.click('#campaignMenu')
     await click('theatre')
     assert(await p.isDisabled('[data-pick="'+i+'"]'))
   }else{
     assert.match(await p.innerText('#panel'),/Operation complete/i)
     await shot('victory')
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
