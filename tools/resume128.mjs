import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {encodeBattle} from '../single-check.js'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out=process.env.OUT||'docs/evidence/core128/resume'
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const runs=[],errors=[]
try{
 const p=await b.newPage({viewport:{width:1024,height:600}})
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:'dist/Abyss.html',contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const key=k=>p.keyboard.press(k)
 const read=()=>p.evaluate(()=>({
   clock:document.querySelector('#clock').innerText,rate:document.querySelector('[data-rate].active').dataset.rate,
   paused:!!document.querySelector('[data-act=pause].active'),helm:['heading','speed','depth'].map(id=>document.getElementById(id).value)
 }))
 for(const seed of [7,10]){
   const save=encodeBattle(startEncounter(seed,false,0,true,'ocean112','auto'),[[0,'ocean112',0,'auto']])
   await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),save)
   await p.reload()
   await p.locator('[data-act=continueBattle]').click()
   await p.locator('[data-rate="4"]').click()
   await key('Space')
   await p.waitForFunction(()=>!document.querySelector('#clock').innerText.startsWith('00:00'))
   await key('q')
   await p.waitForSelector('#passageReview')
   const first=await read()
   const review=await p.innerText('#passageReview')
   assert.match(review,/Esc resumes 4×/)
   assert.match(review,seed===7?/Transit during hold/:/Transit at entry/)
   const visible=await p.evaluate(()=>{
     const e=document.activeElement,r=e.getBoundingClientRect()
     return e.dataset.act==='close'&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e
   })
   assert.ok(visible)
   await p.screenshot({path:out+'/'+seed+'.jpg',quality:87})
   await p.waitForTimeout(650)
   assert.deepEqual(await read(),first)
   await key('Escape')
   await p.waitForFunction(time=>document.querySelector('#clock').innerText!==time,first.clock)
   const resumed=await read()
   assert.equal(resumed.rate,'4')
   assert.equal(resumed.paused,false)
   assert.deepEqual(resumed.helm,first.helm)
   runs.push({seed,first,review,visible,resumed})
   console.log(seed,first.clock,resumed.clock)
 }
 assert.deepEqual(errors,[])
}finally{
 await b.close()
 await writeFile(out+'/live.json',JSON.stringify({runs,errors},null,2)+'\n')
}
