import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {newFront,advance,threat} from '../front.js'
await mkdir('results',{recursive:true})
let front=newFront(2)
while(front.turn<10&&!front.result){
  front=front.turn%2===0?advance(front,null,null):advance(front,threat(front),{win:true,hull:80,repairs:1,ammo:0})
}
assert.equal(front.turn,10)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.click('[data-act='+a+']:visible')
 const openCampaign=async()=>{await p.click('#campaignMenu');await click('campaign')}
 const shot=name=>p.screenshot({path:'results/cover-'+name+'.png',fullPage:true})
 await openCampaign()
 await p.evaluate(()=>document.fonts.ready)
 await shot('start')
 for(const width of [1280,1366,1440,1920]){
   await p.setViewportSize({width,height:800})
   const overflow=await p.locator('#panel').evaluate(el=>el.scrollWidth-el.clientWidth)
   console.log('width',width,'overflow',overflow)
   if(width===1366)await shot('laptop')
   if(width===1920)await shot('wide')
   assert(overflow<2)
 }
 await p.setViewportSize({width:1280,height:800})
 for(const choice of ['refit','cover']){
   await p.evaluate(c=>localStorage.setItem('abyss.line.1',JSON.stringify(c)),front)
   await p.reload()
   await openCampaign()
   await shot('decision')
   assert.match(await p.innerText('[data-act=refit]'),/Defeat/)
   await click(choice)
   const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.line.1')))
   assert.deepEqual(after,advance(front,null,null,choice==='cover'))
   console.log(choice,after.turn,after.front,after.report,after.result)
   if(choice==='refit')assert.match(await p.innerText('#panel'),/Campaign lost/)
   else {
     await p.reload()
     await openCampaign()
     assert(await p.isDisabled('[data-act=cover]'))
     await shot('spent')
     await p.click('[data-pick].threat')
     await p.click('button[data-sector]')
     await click('menu')
     await click('saveLoad')
     await click('save')
     await p.reload()
     await click('resume')
     await p.waitForSelector('#game:visible')
     assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.1')).battle.c.reserveUsed))
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
