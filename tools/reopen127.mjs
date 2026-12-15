import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle} from '../single-check.js'
const out='docs/evidence/core127/reopen'
await mkdir(out,{recursive:true})
const s=startEncounter(1,false,0,true,'ocean112')
const {closes,opens}=s.battle.traffic
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const frames=[],errors=[]
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:'dist/Abyss.html',contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 for(const time of [closes-1,closes,opens-1,opens]){
   while(s.time<time&&!s.result)step(s)
   assert.equal(s.time,time)
   await p.evaluate(data=>localStorage.setItem('abyss.single.1',data),encodeBattle(s,[[0,'ocean112',0]]))
   await p.reload()
   await p.locator('[data-act=continueBattle]').click()
   await p.waitForSelector('#mainLane:visible')
   assert.ok(await p.isVisible('[data-act=pause].active'))
   const closed=time>=closes&&time<opens
   const status=await p.innerText('#mainLane strong')
   console.log(time,status)
   assert.match(status,closed?/Closed/i:/Clear|open/i)
   assert.equal(await p.locator('#mainLane.closed').count(),Number(closed))
   const clock=await p.innerText('#clock')
   await p.mouse.move(1,1)
   await p.screenshot({path:out+'/'+time+'.jpg',quality:88})
   frames.push({time,clock,status,closed})
 }
 assert.deepEqual(errors,[])
 await writeFile(out+'/live.json',JSON.stringify({frames,errors},null,2)+'\n')
}finally{await browser.close()}
