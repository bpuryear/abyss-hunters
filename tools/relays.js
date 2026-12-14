// Replay the same two-bay decision through the standalone game.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {newFront} from '../front.js'
import {sortie,step,order} from '../sim.js'
import {savePatrol} from '../save.js'
await mkdir('results',{recursive:true})
const s=sortie(newFront(13),4)
while(s.time<149){
  if(!s.battle.guided&&!s.battle.plan.seconds)order(s,'guide')
  step(s)
}
const slot={'abyss.line.1':JSON.stringify(s.battle.c)}
assert(savePatrol(s,{getItem:k=>slot[k],setItem:(k,v)=>slot[k]=v}))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 for(const variant of ['crew','trim']){
   const p=await browser.newPage({viewport:{width:1280,height:800}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
   await p.goto('http://localhost/play')
   await p.evaluate(data=>Object.assign(localStorage,data),slot)
   await p.reload()
   const click=a=>p.click('[data-act='+a+']:visible')
   const shot=key=>p.screenshot({path:'results/relay-'+key+'.png'})
   await click('resume')
   await click('pause')
   assert.equal(await p.innerText('#bandStatus'),'Trim locked')
   assert.match(await p.innerText('#objective'),/75–85 m.*69 m.*Repair Trim/)
   assert.match(await p.innerText('#band'),/Hold 0\/20\s+s/)
   if(variant==='trim'){
     await p.selectOption('#priority','2')
     await shot('decision')
     await click('external')
     await p.waitForSelector('#watch:visible')
     await shot('exterior')
     await click('chart')
   }
   await click('repair')
   await p.click('[data-rate="16"]')
   await p.evaluate(()=>{
     const course=document.querySelector('[data-act=course]')
     const observe=new MutationObserver(()=>{
       if(course.textContent.startsWith('Run to')){
         observe.disconnect()
         course.click()
       }
     })
     observe.observe(course,{childList:true})
   })
   await click('pause')
   await p.waitForFunction(()=>document.querySelector('#clock').textContent.startsWith('05:')||document.querySelector('dialog').open)
   await shot(variant+'-leg')
   if(variant==='trim'){
     await p.waitForFunction(()=>document.querySelector('#band').textContent.match(/Hold [1-9]/))
     await shot('timer')
   }
   await p.waitForSelector('dialog[open]')
   const title=await p.innerText('dialog h2')
   console.log(variant,await p.innerText('#clock'),title,await p.innerText('#bandStatus'))
   await shot(variant+'-end')
   assert.match(title,variant==='trim'?/successful/:/failed/)
   assert.deepEqual(errors,[])
   await p.close()
 }
}finally{await browser.close()}
