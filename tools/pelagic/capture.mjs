import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='results/pelagic/',dir=root+(process.env.OUT||'proof')
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const viewport={width:1440,height:900}
 const p=await browser.newPage({viewport})
 const errors=[],samples=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1250))}})
 const url='http://localhost/pelagic?review&still'
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:root+'Survey.html',contentType:'text/html'}):r.abort())
 await p.goto(url)
 await p.waitForSelector('[data-ready]',{state:'attached',timeout:60000})
 const shot=async id=>{await p.screenshot({path:dir+'/'+id+'.jpg',quality:96});console.log(id)}
 await shot('camera')
 await p.keyboard.press('h')
 const ids=['minke','basking','mola','bluefin']
 for(const [i,id] of ids.entries()){
   for(const [angle,time,yaw,pitch] of [['field',1.12],['quarter',2.1,-.61,i===3?-.015:.14],['motion',1.57]]){
     const result=await p.evaluate(args=>survey(...args),[i,time,yaw,pitch])
     samples.push({id,angle,time,...result})
     await shot(id+'-'+angle)
   }
 }
 assert.deepEqual(errors,[])
 writeFileSync(dir+'/stats.json',JSON.stringify({browser:browser.version(),viewport,errors,samples},null,2)+'\n')
}finally{await browser.close()}
