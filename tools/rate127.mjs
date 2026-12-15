import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle} from '../single-check.js'
const out=process.env.OUT||'docs/evidence/core127/reopen'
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
 for(const time of [closes-1,opens-1]){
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
   await p.locator('[data-rate="4"]').click()
   await p.keyboard.press('v')
   await p.waitForSelector('#sea:visible')
   const sample=()=>p.evaluate(()=>({
     clock:document.querySelector('#clock').innerText,
     rate:document.querySelector('[data-rate].active').dataset.rate,
     paused:!!document.querySelector('[data-act=pause].active'),
     status:document.querySelector('#mainLane strong').innerText,
     closed:document.querySelector('#mainLane').classList.contains('closed')
   }))
   const start=await sample()
   assert.deepEqual(start,{clock,rate:'4',paused:true,status,closed})
   await p.keyboard.press('Space')
   await p.waitForFunction(old=>document.querySelector('#clock').innerText!==old,clock)
   const running=await sample()
   assert.equal(running.closed,!closed)
   assert.equal(running.rate,'4')
   assert.equal(running.paused,false)
   await p.keyboard.press('Space')
   const stopped=await sample()
   await p.keyboard.press('v')
   await p.waitForSelector('#sea',{state:'hidden'})
   const chart=await sample()
   assert.deepEqual(chart,stopped)
   console.log({start,running,chart})
   frames.push({start,running,chart})
 }
 assert.deepEqual(errors,[])
 await writeFile(out+'/rate.json',JSON.stringify({frames,errors},null,2)+'\n')
}finally{await browser.close()}
