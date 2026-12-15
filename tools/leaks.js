import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {newFront} from '../front.js'
import {sortie,step} from '../sim.js'
import {savePatrol} from '../save.js'
await mkdir('results',{recursive:true})
const s=sortie(newFront(1987),1)
while(s.time<169&&!s.result)step(s)
const slot={}
assert(savePatrol(s,{getItem:k=>slot[k],setItem:(k,v)=>slot[k]=v}))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 for(const version of process.env.BASELINE?['old','current']:['current']){
   const p=await browser.newPage({viewport:{width:1280,height:800}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
   const path=resolve(version==='old'?process.env.BASELINE:'dist/Abyss.html')
   await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path,contentType:'text/html'}):r.abort())
   await p.goto('http://localhost/play')
   await p.evaluate(data=>Object.assign(localStorage,data),slot)
   await p.reload()
   const click=a=>p.click('[data-act='+a+']:visible')
   await click('resume')
   await click('pause')
   await click('external')
   await p.waitForSelector('#watch:visible')
   await click('inset')
   await p.waitForTimeout(650)
   assert.match(await p.innerText('#faults'),/speed limited.*depth locked/)
   console.log(version,await p.innerText('#clock'),await p.innerText('#faults'))
   await p.screenshot({path:'results/leaks-'+version+'.png'})
   assert.deepEqual(errors,[])
   if(version==='old'){await p.close();continue}
   assert.match(await p.innerText('#repairEffect'),/lift the module speed limit/)
   assert.match(await p.innerText('[data-act=repair]'),/2 left/)
   await p.selectOption('#priority','2')
   assert.match(await p.innerText('#repairEffect'),/depth control/)
   await click('repair')
   assert(await p.isDisabled('#priority'))
   await click('chart')
   await click('menu')
   await click('save')
   await p.reload()
   await click('resume')
   assert.equal(await p.inputValue('#priority'),'2')
   await p.evaluate(()=>{
     const el=document.querySelector('#faults')
     const observer=new MutationObserver(()=>{
       if(el.textContent.includes('depth locked'))return
       observer.disconnect()
       document.querySelector('[data-act=pause]').click()
     })
     observer.observe(el,{childList:true})
   })
   await p.click('[data-rate="32"]')
   await p.waitForFunction(()=>document.querySelector('#hint').textContent.includes('PAUSED'))
   assert.equal(await p.innerText('#faults'),'Leaking · speed limited')
   assert(await p.isHidden('#detailOrder'))
   assert.match(await p.innerText('[data-act=repair]'),/1 left/)
   assert(await p.isEnabled('#depth'))
   console.log('Recovered crew order and completed repair',await p.innerText('#clock'),await p.innerText('#faults'))
   await click('external')
   await p.waitForSelector('#watch:visible')
   await p.screenshot({path:'results/leaks-restored.png'})
   assert.deepEqual(errors,[])
 }
}finally{await browser.close()}
