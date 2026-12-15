import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 await page.route('**/*',route=>{
   if(route.request().url()==='http://localhost/standalone')return route.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'})
   failures.push(route.request().url())
   return route.abort()
 })
 await page.goto('http://localhost/standalone',{waitUntil:'networkidle'})
 await page.evaluate(()=>document.fonts.ready)
 assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('#home')).backgroundImage.includes('data:image/png')))
 await page.screenshot({path:'results/offline.png'})
 assert.match(await page.innerText('#menuHint'),/Space pauses/ )
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'planner')
 await page.keyboard.press('ArrowLeft')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'ocean')
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'quickCrossing')
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'single')
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'campaign')
 await page.keyboard.press('Enter')
 await page.waitForSelector('button[data-sector]')
 await page.screenshot({path:'results/desktop-front.png'})
 await page.click('button[data-sector="0"]')
 await page.waitForSelector('#game:visible')
 await page.click('[data-act=menu]')
 await page.click('[data-act=quit]')
 await page.click('[data-act=saveHome]')
 await page.waitForSelector('button[data-act=resume]:visible')
 await page.click('[data-act=records]')
 assert.match(await page.innerText('#entries'),/No completed/)
 assert.deepEqual(failures,[])
 console.log('Standalone artifact ran with zero external requests and no script errors.')
}finally{await browser.close()}
