import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const click=a=>p.locator('[data-act='+a+']:visible').last().click()
 const shot=name=>p.screenshot({path:'results/visual-'+name+'.png'})
 await click('periods')
 await click('enterPeriod')
 await p.click('[data-job="0"]')
 await click('pause')
 await click('fire')
 await click('nextEvent')
 await p.waitForSelector('[data-act=pause].active')
 assert.match(await p.innerText('#clock'),/^00:18/)
 await click('external')
 await p.waitForSelector('#sea:visible')
 await click('inset')
 await p.click('[data-unit=C04]')
 await p.waitForTimeout(1000)
 await shot('close')
 await click('common')
 for(const [id,name] of [['C04','submerged'],['C06','escort'],['C05','supply']]){
   await p.click('[data-unit='+id+']')
   await p.waitForTimeout(1000)
   console.log(name,await p.innerText('#watch'))
   await shot(name)
   if(name==='submerged'){
     // A surface sky and sun filled this area when the orbit rose out of the water.
     const png=await p.screenshot({clip:{x:190,y:95,width:560,height:110}})
     const cool=await p.evaluate(async src=>{
       const image=new Image()
       image.src=src
       await image.decode()
       const canvas=document.createElement('canvas')
       canvas.width=image.width
       canvas.height=image.height
       const ctx=canvas.getContext('2d')
       ctx.drawImage(image,0,0)
       const {data}=ctx.getImageData(0,0,image.width,image.height)
       let count=0
       for(let i=0;i<data.length;i+=4)if(data[i+2]>data[i]+15)count++
       return count*4/data.length
     },'data:image/png;base64,'+png.toString('base64'))
     console.log('Submerged upper-frame blue fraction',cool)
     assert(cool>.9,'Expected underwater camera in the paused Iceland scene')
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
