// A native run must expose a hardware WebGL adapter. Refuse software and
// masked drivers instead of turning their timing into a hardware claim.
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {navalRegister} from '../naval-register.js'
const software=process.env.SOFTWARE==='1'
const browser=await chromium.launch({
  executablePath:process.env.CHROME||'/usr/bin/chromium',
  headless:process.env.HEADED!=='1',
  args:software?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:
    ['--enable-gpu','--disable-software-rasterizer']
})
const report={os:process.platform,browser:browser.version(),requested:software?'software':'hardware',views:[]}
try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  report.adapter=await page.evaluate(()=>{
    const gl=document.createElement('canvas').getContext('webgl2')
    if(!gl)return null
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null
  })
  const emulated=/swiftshader|llvmpipe|lavapipe|softpipe|software|basic render|virtualbox|virgl|vmware|warp\b/i
  const known=/nvidia|intel|radeon|apple (m|a)\d|adreno|mali|amd /i
  report.hardware=!!report.adapter&&known.test(report.adapter)&&!emulated.test(report.adapter)
  if(!report.adapter||(!software&&!report.hardware)){
    report.result='No confirmed native WebGL 2 adapter'
    process.exitCode=2
  }else{
    const body=await readFile(process.env.BUILD||'dist/Abyss.html')
    const url='http://localhost/Abyss.html'
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const ids=process.argv.slice(2)
    for(const id of ids.length?ids:['forrestal','skipjack','algol']){
      const unit=navalRegister.find(row=>row.model===id)
      assert.ok(unit,id)
      await page.goto(url)
      await page.click('#newPatrol')
      await page.click('[data-act=planner]')
      await page.click('[data-mission=drill]')
      await page.selectOption('#transitHull','transit-'+id)
      await page.click('#advancedPlan')
      await page.fill('#encounterNumber','5')
      await page.click('#advancedPlan')
      await page.click('[data-act=launchPlan]')
      await page.click('#stationsToggle')
      await page.getByText('Contacts',{exact:true}).last().click()
      const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
      assert.ok((await row.innerText()).toLowerCase().includes(unit.name.toLowerCase()))
      await row.click()
      if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
      await page.keyboard.press('p')
      const detail=await page.locator('#detailAngle').evaluate(o=>!o.hidden)
      await page.selectOption('#orbit',detail?'detail':'quarter')
      await page.click('[data-act=keepPhoto]')
      if(await page.locator('[data-act=pause]:visible').getAttribute('data-icon')==='play')await page.locator('[data-act=pause]:visible').click()
      const result=await page.evaluate(async n=>{
        const canvas=document.getElementById('sea')
        if(!canvas.getClientRects().length)throw Error('Hidden ocean')
        const gl=canvas.getContext('webgl2')
        const ext=gl.getExtension('WEBGL_debug_renderer_info')
        const adapter=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        const pixels=[gl.drawingBufferWidth,gl.drawingBufferHeight]
        const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
        for(let i=0;i<Math.min(30,n);i++)await next()
        let t=await next()
        const ms=[],clock=document.getElementById('clock'),start=clock.innerText
        for(let i=0;i<n;i++){
          const end=await next()
          ms.push(end-t)
          t=end
        }
        ms.sort((a,b)=>a-b)
        return {adapter,pixels,start,end:clock.innerText,frames:n,medianMs:ms[Math.floor(n*.5)],p95Ms:ms[Math.ceil(n*.95)-1]}
      },Number(process.env.FRAMES||240))
      assert.equal(result.adapter,report.adapter,'Game uses a different WebGL adapter')
      assert.ok(result.pixels.every(n=>n>0))
      assert.notEqual(result.start,result.end,'Patrol clock did not advance')
      assert.deepEqual(errors,[])
      report.views.push({id,detail,...result})
    }
    report.result='Browser frame intervals during live patrol'
  }
}finally{
  console.log(JSON.stringify(report,null,2))
  await browser.close()
}
