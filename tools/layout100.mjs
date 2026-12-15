// Desktop workspace persistence. Restore the same paused crossing on each launch.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const baseline=process.env.BASELINE==='1'
const out=resolve(process.env.OUT||'/tmp/layout100')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=await readFile('docs/evidence/core99/before99.txt','utf8')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const data={baseline,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>data.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
 await p.addInitScript(text=>{
   if(!localStorage.getItem('abyss.single.1'))localStorage.setItem('abyss.single.1',text)
 },raw)
 const key=k=>p.keyboard.press(k)
 async function launch(reload=false){
   if(reload)await p.reload()
   else await p.goto('http://localhost/play')
   await p.locator('[data-act=continueBattle]').click()
   await p.evaluate(()=>document.fonts.ready)
 }
 async function check(name,compact,folded,wide,exterior=false,shot=false){
   const row=await p.evaluate(async()=>{
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
     const el=id=>document.getElementById(id)
     const button=a=>document.querySelector('[data-act='+a+']')
     const state=s=>el('game').classList.contains(s)
     return {
       viewport:innerWidth,compact:el('helm').classList.contains('compact'),
       folded:state('folded'),wide:state('wide'),exterior:state('exterior'),
       expanded:button('helmSize').getAttribute('aria-expanded'),
       panel:button('fold').getAttribute('aria-expanded'),inset:button('wide').getAttribute('aria-pressed'),
       height:el('helm').offsetHeight,width:el('map').offsetWidth,
       controls:!!el('helm').querySelector('.control-line').offsetHeight,
       sidebar:!!document.querySelector('aside').offsetWidth,
       orders:[el('clock').innerText,...Array.from(el('helm').querySelectorAll('input')).map(x=>x.value)]
     }
   })
   console.log(name,row.viewport,row.height,row.width,row.compact,row.folded,row.wide)
   data.cases.push({name,...row})
   if(shot)await p.screenshot({path:resolve(out,name+'.jpg'),quality:85,type:'jpeg'})
   assert.deepEqual(row.orders,data.cases[0].orders)
   assert.deepEqual([row.compact,row.folded,row.wide,row.exterior],[compact,folded,wide,exterior])
   assert.deepEqual([row.expanded,row.panel,row.inset],[!compact,!folded,wide].map(String))
   assert.equal(row.controls,row.viewport<1100||!compact)
   if(!exterior)assert.equal(row.sidebar,!folded)
   return row
 }
 await launch()
 const original=await check('initial',false,false,false)
 await key('h');await key('o')
 const custom=await check('custom',true,true,false,false,true)
 assert.ok(custom.height<original.height&&custom.width>original.width)
 await p.setViewportSize({width:1024,height:600})
 await key('h')
 await check('narrow',baseline,true,false,false,true)
 await p.setViewportSize({width:1280,height:720})
 await check('returned',true,true,false)
 await key('v')
 await p.locator('[data-act=wide]:visible').waitFor()
 const small=await check('small',true,true,false,true)
 await key('m')
 const large=await check('large',true,true,true,true)
 assert.ok(large.width>small.width)
 await launch(true)
 const keep=!baseline
 await check('reload',keep,keep,keep,false,true)
 await key('v')
 await p.locator('[data-act=wide]:visible').waitFor()
 const restored=await check('exterior',keep,keep,keep,true,true)
 assert.equal(restored.width,keep?large.width:small.width)
 if(keep){
   await key('m');await key('v');await key('o');await key('h')
   await launch(true)
   await check('reset',false,false,false)
 }
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'review.json'),JSON.stringify(data,null,2)+'\n')
}
