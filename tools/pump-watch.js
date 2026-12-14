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
s.battle.own.water=540
s.battle.pumping=true
const slot={}
assert(savePatrol(s,{getItem:k=>slot[k],setItem:(k,v)=>slot[k]=v}))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
   const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 await p.evaluate(data=>Object.assign(localStorage,data),slot)
 await p.reload()
 const click=a=>p.click('[data-act='+a+']:visible')
 await click('resume')
 await click('pause')
 assert.match(await p.innerText('#bilge'),/90% · Holding/)
 await click('repair')
 assert.match(await p.innerText('#panel'),/Flooding warning/)
 await p.screenshot({path:'results/pump-warning.png'})
 await click('close')
 assert.equal(await p.getAttribute('[data-act=pump]','aria-pressed'),'true')
 await click('repair')
 await click('acceptRepair')
 assert.match(await p.innerText('#bilge'),/Rising/)
 assert.ok(await p.isDisabled('[data-act=pump]'))
 assert.match(await p.innerText('[data-act=repair]'),/Repairing 60 s/)
 assert.deepEqual(errors,[])
 console.log('Two leaks at 90% on reload. Cancel preserved pumps. Proceed reassigned crew and water rose.')
}finally{await browser.close()}
