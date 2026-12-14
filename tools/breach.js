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
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve(process.env.BASELINE||'dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.locator('[data-act='+a+']:visible').last().click()
 await click('single')
 await p.waitForSelector('#sea:visible')
 await click('pause')
 await click('chart')
 await click('course')
 const name=process.env.BASELINE?'before':'after'
 const event=async()=>{
   await click('nextEvent')
   await p.waitForSelector('[data-act=pause].active')
   console.log(name,await p.innerText('#clock'),await p.innerText('#faults'))
 }
 const capture=async stage=>{
   await click('external')
   await p.waitForSelector('#sea:visible')
   await p.waitForTimeout(550)
   await p.screenshot({path:'results/breach-'+name+'-'+stage+'.png'})
   await click('chart')
 }
 await click('fold')
 await event()
 assert.match(await p.innerText('#clock'),/^01:15/)
 await capture('hit')
 await click('patch')
 await event()
 assert.match(await p.innerText('#clock'),/^01:33/)
 await capture('work')
 await event()
 assert.match(await p.innerText('#clock'),/^01:45/)
 await capture('sealed')
 await event()
 await capture('later')
 assert.match(await p.innerText('#clock'),/^01:53/)
 assert.equal(await p.innerText('#faults'),'All clear')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
