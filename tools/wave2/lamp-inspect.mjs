// node tools/wave2/lamp-inspect.mjs Inspect.html captures
import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const [file,out]=process.argv.slice(2)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME??'/usr/bin/chromium',
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1152,height:740},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.setContent(await readFile(file,"utf8"))
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  async function snap(name){
    await settle()
    assert.deepEqual(errors,[])
    return page.screenshot({path:out+'/'+name+'.jpg',quality:93})
  }
  const views=new Set()
  for(const id of ['tribal-0','river-0','z36-0','flower-0','flower-1']){
    await page.selectOption('#ship',id)
    const lit=await snap(id)
    await page.click('#lamp')
    const off=await snap(id+'-off')
    // Sample well outside the drum. A glowing lens alone cannot pass.
    const haze=await page.evaluate(async pair=>{
      const [on,off]=await Promise.all(pair.map(async data=>{
        const image=new Image()
        image.src='data:image/jpeg;base64,'+data
        await image.decode()
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.canvas.width=image.width
        ctx.canvas.height=image.height
        ctx.drawImage(image,0,0)
        return ctx.getImageData(0,120,image.width,500).data
      }))
      let pixels=0
      for(let i=0;i<on.length;i+=4){
        const x=(i/4)%1152
        if(Math.abs(x-576)>200&&on[i]-off[i]>14)pixels++
      }
      return pixels
    },[lit,off].map(file=>file.toString('base64')))
    console.log(id,'lit mist pixels',haze)
    assert.ok(haze>2500,id+' visible mist')
    await page.click('#lamp')
    assert.ok(lit.equals(await snap(id)),id+' repeatability')
    views.add(lit.toString('base64'))
    console.log(id,lit.length)
  }
  assert.equal(views.size,5)
  await page.selectOption('#sky',{label:'Day'})
  await snap('day')
  await page.click('#play')
  await page.waitForFunction(()=>Number(document.getElementById('clock').value)>3.8)
  await page.click('#play')
  assert.equal(await page.textContent('#play'),'Play')
  const t=await page.inputValue('#clock')
  await settle()
  assert.equal(await page.inputValue('#clock'),t)
  await page.locator('#clock').fill('8.5')
  await page.click('#home')
  await page.setViewportSize({width:390,height:820})
  await snap('mobile')
  assert.equal(await page.textContent('#read'),'8.50 s')
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
}finally{await browser.close()}
