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
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.locator('[data-act='+a+']:visible').last().click()
 const shot=name=>p.screenshot({path:'results/scene-'+name+'.png'})
 await click('single')
 await p.waitForSelector('#sea:visible')
 await click('pause')
 await click('fire')
 await click('combat')
 const title=()=>p.innerText('#shotTitle')
 assert.equal(await title(),'Departure')
 await shot('departure')
 await p.click('[data-unit=C05]')
 await click('pause')
 for(const name of ['Sable','Contact','Impact','Aftermath','Return']){
   await p.waitForFunction(stage=>document.querySelector('#shotTitle').textContent===stage,name,{timeout:90000})
   const expected=['Contact','Impact','Aftermath'].includes(name)?'Petrel':'Sable'
   assert.equal(await p.innerText('#shotEvent'),'View · '+expected)
   console.log(name,await p.innerText('#shotTime'),await p.innerText('#watch'))
   if(name==='Contact'||name==='Impact'||name==='Aftermath')assert.match(await p.innerText('#watch'),/PETREL/)
   if(name==='Return')assert.match(await p.innerText('#watch'),/SABLE/)
   await shot(name.toLowerCase())
 }
 await click('pause')
 assert.equal(await p.getAttribute('[data-unit=C05]','aria-pressed'),'true')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
