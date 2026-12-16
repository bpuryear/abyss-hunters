// Real-time keyboard run from the repo root, after the --fauna build.
// Keep the dive log in view (it collapses at heights below 536 px).
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const game='results/fauna/Shelf-Dive.html',out=process.env.OUT||'results/fauna/play'
const body=await readFile(game),hash=b=>createHash('sha256').update(b).digest('hex')
const viewport={width:800,height:544},url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const deviceScaleFactor=Number(process.env.SCALE||1)
const page=await browser.newPage({viewport,deviceScaleFactor})
page.setDefaultTimeout(60000)
const report={game,bytes:body.length,sha256:hash(body),viewport,deviceScaleFactor,browser:browser.version(),captures:[],errors:[]}
const save=()=>writeFile(out+'/results.json',JSON.stringify(report,null,2)+'\n')
page.on('pageerror',e=>report.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,1000))})
await page.route('**/*',r=>{
 if(r.request().url()===url)return r.fulfill({body,contentType:'text/html'})
 report.errors.push('Unexpected request '+r.request().url().slice(0,250))
 return r.abort()
})
const press=k=>page.keyboard.press(k)
const click=id=>page.locator('#'+id).click()
const read=()=>page.locator('#chrome').evaluate(h=>{
 const data={site:h.querySelector('h1').innerText,lamps:h.querySelector('#light').classList.contains('on')}
 for(const key of ['serial','range','sample','log','pause','cam','branch']){
   data[key]=h.querySelector('#'+key).innerText.trim()
 }
 const instruments=h.querySelector('#readout')
 if(instruments.classList.contains('studying'))data.subject=instruments.dataset.label
 return data
})
async function snapshot(name){
 const state=await read(),file=name+'.jpg'
 const image=await page.screenshot({path:out+'/'+file,quality:93})
 report.captures.push({file,sha256:hash(image),...state})
 console.log(file,state.site,state.range,state.log)
 await save()
 return state
}
async function approach(revisit=false){
 const start=await read()
 assert.match(start.sample,/^Approach/)
 await page.keyboard.down('w')
 try{
   await page.locator('#sample').filter({hasText:revisit?'Inspect again':'Log sighting'}).waitFor()
 }finally{
   await page.keyboard.up('w')
 }
 await press('Space')
 assert.ok(parseFloat((await read()).range)<parseFloat(start.range))
 await press('f')
 await page.locator('#sample').filter({hasText:'Next site'}).waitFor()
}
async function scene(){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 return hash(await page.screenshot({clip:{x:240,y:160,width:320,height:180}}))
}
async function photo(){
 const [download]=await Promise.all([page.waitForEvent('download'),press('p')])
 const file=download.suggestedFilename()
 assert.match(file,/^Abyss-.*\.png$/)
 await download.saveAs(out+'/'+file)
 const image=await readFile(out+'/'+file)
 assert.equal(image.toString('hex',0,8),'89504e470d0a1a0a')
 const width=image.readUInt32BE(16),height=image.readUInt32BE(20)
 assert.equal(width,Math.floor(viewport.width*Math.min(deviceScaleFactor,1.25)))
 assert.equal(height,Math.floor(viewport.height*Math.min(deviceScaleFactor,1.25)))
 report.photo={file,sha256:hash(image),width,height,bytes:image.length}
}
try{
 await page.goto(url)
 await page.locator('body[data-ready]').waitFor()
 await page.locator('#log').waitFor()
 const start=await snapshot('launch')
 assert.match(start.branch,/Wildlife/i)
 await click('branch')
 const wildlife=await snapshot('wildlife')
 assert.match(wildlife.serial,/06\s*·\s*10/)
 assert.match(wildlife.branch,/Reef/i)
 await click('branch')
 assert.deepEqual(await read(),start)
 const stations=new Set()
 for(let i=1;i<=10;i++){
   await press(String(i%10))
   const before=await read()
   const id=String(i).padStart(2,'0')
   assert.ok(before.serial.includes(id+' '),before.serial)
   stations.add(before.site)
   await approach()
   const logged=await snapshot('logged-'+id)
   assert.equal(logged.site,before.site)
   assert.equal(logged.cam,'Return')
   assert.equal(logged.pause,'Resume')
   assert.ok(logged.subject)
   assert.ok(logged.log.startsWith(i+' / 10'),logged.log)
   if(i===8){
     await page.locator('#toast').waitFor({state:'hidden'})
     const frozen=await scene()
     await page.waitForTimeout(600)
     assert.equal(await scene(),frozen)
     await press('l')
     assert.notEqual(await scene(),frozen)
     assert.equal((await snapshot('lamps-off')).lamps,false)
     await press('l')
     assert.equal(await scene(),frozen)
     await photo()
     await press('c')
     await page.locator('#sample').filter({hasText:'Inspect again'}).waitFor()
     const back=await snapshot('return')
     assert.equal(back.range,logged.range)
     assert.equal(back.log,logged.log)
     assert.equal(back.cam,start.cam)
     assert.match(back.sample,/^Inspect again/)
     await press('f')
     await page.locator('#sample').filter({hasText:'Next site'}).waitFor()
     assert.deepEqual(await read(),logged)
   }
   if(i!==10)await press('Space')
 }
 assert.equal(stations.size,10)
 await press('f')
 const wrap=await read()
 assert.equal(wrap.site,start.site)
 await click('branch')
 await press('Space')
 await approach(true)
 const revisit=await snapshot('revisit')
 assert.equal(revisit.site,wildlife.site)
 assert.equal(revisit.log,wrap.log)
 assert.ok(revisit.log.startsWith('10 / 10'))
 assert.deepEqual(report.errors,[])
 report.passed=true
}catch(e){
 report.passed=false
 report.failure=e.stack.slice(0,2000)
 await snapshot('failure').catch(()=>{})
 throw e
}finally{
 await save()
 await browser.close()
}
