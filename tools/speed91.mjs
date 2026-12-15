import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/speed91')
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
 await act('ocean').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
 await p.waitForSelector('#sea:visible')
 await act('chart').click()
 await p.evaluate(()=>document.fonts.ready)
 const map=p.locator('#map')
 const {width:w,height:h}=await map.boundingBox()
 const tap=async(x,y)=>map.click({position:{x:x*w,y:y*h}})
 const state=()=>p.evaluate(()=>['heading','speed','helmMode','clock'].map(id=>{
   const el=document.getElementById(id)
   return el.value??el.textContent
 }))
 const shot=async name=>{
   await p.mouse.move(1,1)
   const ui=await p.locator('#panel').evaluate(el=>({
     text:el.innerText,overflow:el.scrollHeight-el.clientHeight,
     widthOverflow:el.scrollWidth-el.clientWidth,
     obscured:[...el.querySelectorAll('button')].filter(button=>{
       const box=button.getBoundingClientRect()
       return !button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
     }).map(b=>b.innerText),
     chosen:el.querySelector('[data-kn][aria-pressed=true]')?.dataset.kn,
     confirm:el.querySelector('[data-act=confirmDetour]')?.innerText
   }))
   data.cases.push({name,...ui,state:await state()})
   console.log(name,ui)
   await p.screenshot({path:resolve(out,name+'.png')})
   assert.deepEqual(ui.obscured,[])
   assert.ok(ui.overflow<=1&&ui.widthOverflow<=1)
   return ui
 }
 const open=async()=>{await act('waypoint').click();await tap(.51,.47)}
 const original=await state()
 await open()
 const base=await shot('default')
 if(!process.env.BASELINE){
   assert.equal(base.chosen,'16')
   const pick=kn=>p.locator('[data-kn="'+kn+'"]').click()
   await pick(9)
   const slow=await shot('slow')
   assert.match(slow.confirm,/anyway/)
   await pick(28)
   const hot=await shot('fast')
   assert.match(hot.text,/Proposed 28 kn/)
   assert.deepEqual(await state(),original)
   await p.keyboard.press('Escape')
   assert.deepEqual(await state(),original)
   await open()
   await pick(12)
   await act('confirmDetour').click()
   const after=await state()
   assert.equal(after[1],'12')
   assert.match(after[2],/W1/)
   await act('fold').click()
   await act('direct').click()
   await shot('folded')
   await p.keyboard.press('Escape')
   assert.deepEqual(await state(),after)
   await act('fold').click()
   await act('menu').click()
   await act('saveBattle').click()
   await p.getByRole('heading',{name:'Battle saved'}).waitFor()
   const journal=await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.single.1'))[3])
   assert.deepEqual(journal.slice(1).map(row=>row[1]),['waypoint','speed'])
   data.journal=journal
   await p.reload()
   await act('continueBattle').click()
   assert.deepEqual(await state(),after)
   await p.screenshot({path:resolve(out,'restored.png')})
   await act('direct').click()
   await pick(16)
   await act('confirmDetour').click()
   assert.equal((await state())[1],'16')
   assert.doesNotMatch((await state())[2],/W1/)
 }
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'speed.json'),JSON.stringify(data,null,2)+'\n')
}
