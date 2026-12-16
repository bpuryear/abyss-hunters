import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const click=a=>page.locator('[data-act='+a+']:visible').first().click()
 const shot=name=>page.screenshot({path:'results/race-'+name+'.png'})
 const url=process.env.URL||'http://localhost:3000'
 for(const move of [false,true]){
   await page.goto(url,{waitUntil:'networkidle'})
   await page.evaluate(()=>localStorage.clear())
   await page.reload()
   await page.click('#campaignMenu')
   await click('campaign')
   await page.click('button[data-pick="0"]')
   await page.click('button[data-sector="0"]')
   assert.match(await page.innerText('#race'),/km to Station/)
   if(move)await click('course')
   else await shot('approach')
   await page.click('[data-rate="16"]')
   if(!move){
     await page.waitForSelector('#race.closing')
     await click('pause')
     const before=await page.innerText('#race')
     await shot('countdown')
     await click('menu')
     await click('saveLoad')
     await click('save')
     await page.reload()
     await click('resume')
     assert.equal(await page.innerText('#race'),before)
     await page.click('[data-rate="16"]')
   }
   await page.waitForSelector('#panel[open] .timeSheet',{timeout:45000})
   const result=await page.innerText('#panel')
   console.log(result.replaceAll('\n',' '))
   assert.match(result,move?/Station held/:/Gannet completed the route first/)
   await shot(move?'won':'lost')
   await click('returnLine')
   await click('home')
   await page.click('#referenceMenu')
   await click('records')
   assert.match(await page.innerText('#entries'),move?/Station held/:/Gannet completed/)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
