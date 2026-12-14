import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
const p=await b.newPage()
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
p.setDefaultTimeout(10000)
for(const [width,height] of [[1440,900],[1280,720],[1920,1080],[1366,768]]){
 await p.setViewportSize({width,height})
 await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
 const click=a=>p.locator('button[data-act='+a+']:visible').first().click()
 const shot=async key=>p.screenshot({path:'results/'+key+width+'.png'})
 await shot('menu')
 await click('brief')
 if(width===1440)await shot('orders')
 await click('close')
 await click('start')
 await shot('plot')
 console.log(width,await p.evaluate(()=>['#top','#game','#helm','.slip'].map(sel=>{const el=document.querySelector(sel);return [sel,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]})))
 if(width>=960){
   await p.locator('#tracks button').first().click()
   assert.match(await p.innerText('#detail'),/Bearing/)
   await click('pause')
   await p.locator('#speed').press('Home')
   await p.locator('#speed').press('ArrowRight')
   assert.equal(await p.inputValue('#speed'),'1')
   if(width>1150){
     await p.locator('.gyro').click({position:{x:76,y:47}})
     assert.equal(await p.inputValue('#heading'),'90')
   }else{
     await p.locator('#heading').press('Home')
     assert.equal(await p.inputValue('#heading'),'0')
   }
   await shot('ordersSet')
 }
}
}finally{await b.close()}
