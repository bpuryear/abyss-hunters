const polar=process.argv.includes('--ice'),coast=polar||process.argv.includes('--strait')
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=resolve('results/'+(polar?'ice':coast?'strait':'industry'))
mkdirSync(dir+'/combined',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--disable-accelerated-2d-canvas','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage()
 p.setDefaultTimeout(75000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const url='http://localhost/complete'
 await p.route('**/*',r=>{
   if(r.request().url()===url)return r.fulfill({path:dir+'/Abyss-Offshore.html',contentType:'text/html'})
   errors.push(r.request().url().slice(0,140))
   return r.abort()
 })
 const shot=name=>p.screenshot({path:dir+'/combined/'+name+'.jpg',quality:92})
 await p.goto(url)
 for(const [width,height] of [[375,700],[1024,640],[1440,900]]){
   await p.setViewportSize({width,height})
   await shot('menu'+width)
   assert.ok(await p.evaluate(()=>document.querySelector("#menuHint").getBoundingClientRect().bottom<=document.querySelector(".menuColumns").getBoundingClientRect().top))
   for(const id of ['openOffshore','openGuide','openDive']){
     await p.locator('#'+id).click({trial:true,timeout:5000})
   }
 }
 await p.click('#openOffshore')
 const f=p.frameLocator('iframe[title=Offshore]')
 await f.locator('body[data-ready]').waitFor()
 await f.locator('#pause').click()
 await f.locator('#tools button').nth(2).click()
 if(coast){
   if(polar){
     assert.equal(await f.locator('#title').innerText(),'Rime')
     await shot('rime')
     await f.locator('#route').click()
     await f.locator('#tools button').nth(2).click()
     assert.equal(await f.locator('#title').innerText(),'Sundby')
   }
   await shot('sundby')
   await f.locator('#route').click()
   await f.locator('#tools button').nth(2).click()
   assert.equal(await f.locator('#title').innerText(),'Atlas')
 }
 await shot('atlas')
 await p.keyboard.press('Escape')
 await p.waitForSelector('dialog iframe',{state:'detached'})
 assert.equal(await p.evaluate(()=>document.activeElement.id),'openOffshore')
 if(coast){
   await p.click('#openDive')
   const dive=p.frameLocator('iframe[title="Shelf dive"]')
   await dive.locator('body[data-ready]').waitFor()
   await dive.locator('#pause').click()
   await dive.locator('#branch').click()
   assert.equal(await dive.locator('h1').textContent(),'White-beaked dolphins')
   await shot('wildlife')
   await dive.locator('#port').click()
   await p.waitForSelector('dialog iframe',{state:'detached'})
 }
 await p.click('#openGuide')
 const guide=p.frameLocator('iframe[title="North Atlantic field guide"]')
 const ready=guide.locator('body[data-ready]')
 await ready.waitFor()
 const initial=await ready.getAttribute('data-ready')
 await guide.locator('#pause').click()
 await guide.locator('nav button').nth(1).click()
 await ready.waitFor()
 assert.notEqual(await ready.getAttribute('data-ready'),initial)
 await shot('guide')
 await p.locator('dialog > button').click()
 await p.waitForSelector('dialog iframe',{state:'detached'})
 assert.equal(await p.evaluate(()=>document.activeElement.id),'openGuide')
 await p.click('[data-act=planner]')
 await p.click('[data-size=crossing]')
 await shot('planner')
 assert.deepEqual(errors,[])
 console.log('3 menu sizes, launch, camera, return and Convoy crossing passed offline')
}finally{await browser.close()}
