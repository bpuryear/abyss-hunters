import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/route88')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
const data={width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 const p=await browser.newPage({viewport:{width,height}})
 p.on('pageerror',e=>data.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const act=a=>p.locator('[data-act='+a+']:visible').last()
 // Observe the labels actually painted on the player's chart.
 await p.evaluate(()=>{
   const c=document.getElementById('map').getContext('2d'),fill=c.fillText
   window.labels=[]
   c.fillText=function(t,...rest){
     if(/NORTH PASSAGE|North passage|^Goal$|^Later$/.test(t))window.labels.push(t)
     return fill.call(this,t,...rest)
   }
 })
 await act('ocean').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
 await p.waitForSelector('#sea:visible')
 await p.evaluate(()=>document.fonts.ready)
 async function capture(name,order,early){
   const button=act(order)
   await p.waitForFunction(()=>window.labels.length>0)
   const state=await p.evaluate(()=>({
     labels:[...new Set(window.labels)],mode:document.getElementById('helmMode').textContent,
     clock:document.getElementById('clock').innerText,
     task:document.querySelector('#game.folded')?document.querySelector('#dispatch span').innerText:document.getElementById('objective').textContent
   }))
   state.button=await button.innerText()
   data.cases.push({name,...state})
   console.log(name,state)
   assert.match(state.clock,/^00:00/)
   assert.equal(state.labels.some(t=>/^later/i.test(t)),early)
   assert.ok(await button.isEnabled())
   assert.match(state.mode,early?/Manual/:/Auto/)
   assert.match(state.task,/Then hold North passage/)
   if(name==='compact'||name==='released'){
     assert.equal(await p.locator('#dispatch strong').textContent(),early?'Manual helm':'Auto helm')
     assert.ok(await p.locator('#dispatch span').evaluate(el=>el.scrollWidth<=el.clientWidth))
   }
   await p.mouse.move(1,1)
   await p.screenshot({path:resolve(out,name+'.png')})
 }
 await capture('inset','guide',true)
 await p.evaluate(()=>window.labels=[])
 await act('chart').click()
 await capture('manual','course',true)
 await p.evaluate(()=>window.labels=[])
 await act('course').click()
 await capture('ordered','course',false)
 await p.evaluate(()=>window.labels=[])
 await act('fold').click()
 await capture('compact','foldGuide',false)
 await p.evaluate(()=>window.labels=[])
 await act('foldGuide').click()
 await capture('released','foldGuide',true)
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'route.json'),JSON.stringify(data,null,2)+'\n')
}
