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
 const error=e=>{console.error(String(e).slice(0,1200));errors.push(e)}
 p.on('pageerror',error)
 p.on('console',m=>{if(m.type()==='error')error(m.text())})
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>{console.log('click',a);return p.locator('[data-act='+a+']:visible').last().click()}
 const shot=name=>p.screenshot({path:'results/era-'+name+'.png'})
 await shot('home')
 await p.click('#referenceMenu')
 await click('periods')
 for(const i of [0,2,3,1]){
   await p.click('[data-region="'+i+'"]')
   await p.click('[data-slot="'+(i===1?5:3)+'"]')
   await shot('register'+i)
   assert.equal(await p.locator('[data-slot]').count(),10)
   assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(i===1){
     await click('inspectHull')
     await p.waitForSelector('.study-mark:text("m ×")')
     await p.click('.study-tools button:text("Severe")')
     await p.waitForTimeout(650)
     await shot('study')
     await click('inspectHull')
   }
   if(i===3){
     await p.reload()
     await p.click('#referenceMenu')
     await click('periods')
     await p.click('[data-region="0"]')
     assert.match(await p.innerText('[data-act=enterPeriod]'),/Day 2/)
     await p.click('[data-region="3"]')
   }
   await click('enterPeriod')
   console.log(await p.innerText('#panelTitle'))
   if(i!==1){
     await click('refitTheatre')
     await p.click('#panel [data-act=periods]')
   }
 }
 await p.click('[data-pick="1"]')
 await p.click('[data-job="1"]')
 await click('pause')
 await p.setViewportSize({width:1280,height:720})
 await shot('chart')
 const action=await p.locator('[data-act=fire]').boundingBox()
 assert(action.y+action.height<=(await p.locator('#helm').boundingBox()).y)
 await click('switchLane')
 assert.match(await p.innerText('#objective'),/North road/)
 await shot('detour')
 await click('switchLane')
 await p.setViewportSize({width:1440,height:900})
 await click('fire')
 await p.click('[data-rate="16"]')
 await click('pause')
 await p.waitForSelector('[data-unit=C05] small:text("Damaged")')
 await click('pause')
 await click('external')
 await p.waitForSelector('#sea:visible')
 await click('inset')
 const traffic=await p.locator('[data-unit^=P]').getAttribute('data-unit')
 for(const id of [traffic,'C05','C06','C07','C04']){
   await p.click('[data-unit='+id+']')
   await p.waitForTimeout(800)
   if(id===traffic)assert(await p.isDisabled('[data-act=fire]'))
   await shot(id===traffic?'transit':id)
   console.log(id,await p.innerText('#watch'))
 }
 assert.deepEqual(errors,[])
 console.log('Historical register and Pacific patrol passed.')
}finally{await browser.close()}
