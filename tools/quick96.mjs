import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/quick96')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
const data={width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 const p=await browser.newPage({viewport:{width,height}})
 p.on('pageerror',e=>data.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
 const start=new Date('2026-01-01')
 await p.clock.install({time:start})
 await p.goto('http://localhost/play')
 await p.evaluate(()=>document.fonts.ready.then(()=>true))
 await p.clock.pauseAt(new Date(+start+60000))
 const tick=ms=>p.clock.fastForward(ms)
 const act=a=>p.locator('[data-act='+a+']:visible').last()
 async function click(el){
   if(typeof el==='string')el=act(el)
   const {x,y}=await el.evaluate(b=>{
     const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
     if(!b.contains(document.elementFromPoint(x,y)))throw Error('Covered '+b.innerText)
     return {x,y}
   })
   await p.mouse.click(x,y)
 }
 const state=()=>p.evaluate(()=>{
   const get=id=>document.getElementById(id)
   return {time:get('clock').textContent,mode:get('helmMode').textContent,order:get('speed').value,
     actual:get('speedVal').textContent,range:get('range').textContent,eta:get('eta').textContent,lane:get('mainLane').innerText,hint:get('hintText').textContent}
 })
 const key=k=>p.keyboard.press(k)
 async function menu(label){
   await tick(60)
   const box=await p.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect()
     return {top:rect('.title').top,end:rect('#menuHint').bottom,footer:rect('#home footer').top,active:document.querySelector('nav .preferred')?.dataset.act}
   })
   console.log(label,box)
   data.cases.push({label,...box})
   await p.screenshot({path:out+'/'+label+'.png'})
   assert.ok(box.top>=0&&box.end<=box.footer)
 }
 await menu('title')
 if(!process.env.BASELINE){
   await key('ArrowRight')
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'planner')
   await key('ArrowLeft')
   await key('ArrowDown')
   await menu('selected')
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'quickCrossing')
   if(width===1280)await key('Enter')
   else await click('quickCrossing')
   await tick(1200)
   const initial=await state()
   console.log(initial)
   data.cases.push(initial)
   assert.match(initial.time,/^00:00/)
   const seed=Number(initial.hint.match(/Crossing #(\d+)/)[1])
   assert.match(initial.hint,/Outer reach/)
   assert.match(await p.innerText('#rangeGoal'),/Outer centre/)
   assert.match(await p.innerText('#report'),/Outer reach selected/)
   assert.ok(await p.locator('.slip .dist').evaluate(e=>e.clientWidth>=e.scrollWidth))
   await p.screenshot({path:out+'/chart.png'})
   await key('Space')
   for(let i=0;i<8;i++)await tick(200)
   await key('Space')
   const paused=await state()
   assert.match(paused.time,/^00:01/)
   await click('menu')
   await click('saveBattle')
   await p.getByRole('heading',{name:'Battle saved'}).waitFor()
   const packet=await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.single.1')))
   assert.equal(packet[1],seed)
   assert.deepEqual(packet[3][0],[0,'crossing',1])
   data.packet=packet
   await p.reload()
   await p.evaluate(()=>document.fonts.ready.then(()=>true))
   await menu('saved')
   await click('continueBattle')
   const restored=await state()
   data.cases.push(restored)
   assert.equal(restored.time,paused.time)
   assert.equal(restored.range,paused.range)
   assert.equal(restored.mode,paused.mode)
   assert.equal(restored.lane,paused.lane)
   await key('n')
   for(let i=0;i<20&&!await p.isVisible('[data-act=pause].active');i++)await tick(1000)
   assert.ok(await p.isVisible('[data-act=pause].active'))
   const event=await state()
   assert.notEqual(event.time,paused.time)
   data.cases.push(event)
   console.log(event)
 }
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await writeFile(out+'/report.json',JSON.stringify(data,null,2))
 await browser.close()
}
