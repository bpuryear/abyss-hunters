import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/brake92')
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
 async function shot(name){
   await p.mouse.move(1,1)
   const entry={name,...await state()}
   if(await p.isVisible('#detourPreview')){
     entry.draft=await p.locator('#panel').innerText()
     entry.extra=await p.locator('#panel').evaluate(e=>e.scrollHeight-e.clientHeight)
   }
   data.cases.push(entry)
   console.log(entry)
   await p.screenshot({path:resolve(out,name+'.png')})
   assert.ok(!entry.extra)
   return entry
 }
 await click('ocean')
 await click('pause')
 await click('chart')
 const box=await p.locator('#map').boundingBox()
 const plot=async()=>{
   await click('waypoint')
   await p.mouse.click(box.x+box.width*.504,box.y+box.height*(process.env.LONG ? .494 : .58))
 }
 const brake=p.locator('#handoff button').last(),through=p.locator('#handoff button').first()
 await plot()
 await click(p.locator('[data-kn="12"]'))
 await click(brake)
 await shot('choice')
 assert.match(await act('confirmDetour').innerText(),/W1 brake · 12\s*kn/)
 await click(through)
 assert.match(await act('confirmDetour').innerText(),/Set W1 · 12\s*kn/)
 await p.keyboard.press('Escape')
 assert.equal((await state()).order,'9')
 await plot()
 await click(brake)
 const predicted=await shot('preview')
 const at=await p.innerText('#routeEntry')
 const rest=await p.locator('[data-kn="16"] span').nth(1).innerText()
 assert.match(predicted.draft,/At rest/)
 await click('confirmDetour')
 const accepted=await shot('accepted')
 assert.match(accepted.mode,/W1 brake/)
 assert.doesNotMatch(accepted.lane,/W1 →/)
 assert.ok(accepted.eta.includes(rest))
 await plot()
 assert.equal(await brake.getAttribute('aria-pressed'),'true')
 await p.keyboard.press('Escape')
 await click('menu')
 await click('saveBattle')
 await p.getByRole('heading',{name:'Battle saved'}).waitFor()
 data.journal=await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.single.1'))[3])
 assert.equal(data.journal[1][2][2],'stop')
 await p.reload()
 await click('continueBattle')
 assert.equal((await state()).mode,accepted.mode)
 async function seek(){
   await click('nextEvent')
   for(let i=0;i<15&&!await p.isVisible('[data-act=pause].active');i++)await tick(1000)
   assert.ok(await p.isVisible('[data-act=pause].active'))
 }
 await seek()
 if(process.env.LONG){
   const report=await shot('interrupt')
   assert.match(report.hint,/Bergen/)
   assert.match(report.mode,/W1 brake/)
   await seek()
   for(let i=0;i<8&&(await state()).mode.includes('W1 brake');i++){
     const event=await shot('interrupt'+(i+2))
     assert.ok(event.time.slice(0,5)<at)
     assert.ok(event.eta.includes(rest))
     await seek()
   }
 }
 const braking=await shot('braking')
 assert.ok(braking.time.startsWith(at))
 assert.equal(braking.mode,'Manual helm')
 assert.match(braking.hint,/braking/)
 assert.equal(braking.order,'0')
 assert.equal(braking.eta,'Slowing')
 await seek()
 const stopped=await shot('stopped')
 assert.ok(stopped.time.startsWith(rest))
 assert.equal(stopped.eta,'Stopped')
 assert.match(stopped.actual,/^0\s*kn/)
 await click(p.locator('.thermal button'))
 assert.equal((await state()).order,'16')
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'brake.json'),JSON.stringify(data,null,2)+'\n')
}
