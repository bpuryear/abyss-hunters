import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const root=resolve('results/fauna'),out=root+'/'+(process.env.OUT||'proof')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[],stats={}
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,700))})
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1800))}})
await page.route('**/*',r=>r.request().url().startsWith('http://localhost/shelf?')?r.fulfill({path:root+'/Shelf-Dive.html',contentType:'text/html'}):r.abort())
const shot=async name=>{
 stats[name]=await page.evaluate(()=>bank.stats())
 await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
 console.log(name,stats[name].triangles,stats[name].calls)
 assert.deepEqual(errors,[])
}
try{
 await page.goto('http://localhost/shelf?review')
 await page.waitForSelector('body[data-ready]',{timeout:35000})
 const animals=['dolphin','seal','medusa','wolffish','lobster']
 for(const [i,id] of animals.entries()){
   if(i<Number(process.env.START||0))continue
   await page.evaluate(i=>bank.visit(i+5),i)
   await page.keyboard.down('w')
   await page.evaluate(()=>bank.step(1.91))
   await page.keyboard.up('w')
   await page.keyboard.press('f')
   assert.equal(await page.evaluate(()=>bank.stats().logged),i+1-Number(process.env.START||0))
   await page.keyboard.press('h')
   await shot(id)
   await page.keyboard.press('h')
 }
 if(!process.env.START)await shot('log')
 await page.keyboard.press('h')
 for(const [i,id] of animals.entries()){
   if(i<Number(process.env.START||0))continue
   await page.evaluate(i=>{
     bank.visit(i+5)
     const [x,y,z]=bank.stats().position
     bank.set(x,y,z-4.95)
     bank.record()
     bank.frame(4.12,-2.63)
   },i)
   await shot(id+'-bow')
   await page.evaluate(()=>bank.frame(5.76,1.45))
   await shot(id+'-side')
 }
 writeFileSync(out+'/survey.json',JSON.stringify(stats,null,2)+'\n')
}finally{await browser.close()}
