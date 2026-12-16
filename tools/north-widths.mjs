import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const regional=process.argv.includes('--regional')
const operation=regional||process.argv.includes('--breakwater')
const out=process.env.OUT||(regional?'results/region-widths':operation?'results/breakwater-widths':'results/north-widths')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const report={operation,regional,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const scale of [100,120]){
    const page=await browser.newPage({storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    page.on('pageerror',e=>report.errors.push(e.message))
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await page.goto(url)
    if(regional){
      await page.click('#referenceMenu')
      await page.click('#home [data-act=periods]')
      await page.click('#panel [data-act=enterPeriod]')
      await page.click('#sailRoute')
    }else{
      await page.click('#campaignMenu')
      await page.click(operation?'#home [data-act=theatre]':'#home [data-act=campaign]')
    }
    if(operation)await page.click('#panel [data-act=refitTheatre]')
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    for(const width of [960,1150,1151,1152,1280,1440,1920]){
      const height=width===960?600:720
      await page.setViewportSize({width,height})
      await page.locator('[data-pick="0"]').press('ArrowRight')
      await page.keyboard.press('Tab')
      const state=await page.evaluate(()=>{
        const panel=document.querySelector('#panel')
        const map=panel.querySelector('.lineMap,.regionChart')
        const targets=[...panel.querySelectorAll('button,input')]
        const misses=targets.filter(el=>{
          const r=el.getBoundingClientRect()
          return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(el=>el.dataset.act??el.dataset.pick??el.dataset.sector??el.dataset.job)
        return {map:[map.clientWidth,map.clientHeight],status:getComputedStyle(map.querySelector(map.classList.contains('regionChart')?'button':'span')).fontSize,
          scroll:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],misses,
          focus:document.activeElement.id||document.activeElement.dataset.sector||document.activeElement.dataset.job,ring:document.activeElement.matches(':focus-visible')}
      })
      if(width===960||width===1280)await page.screenshot({path:out+'/'+width+'-'+scale+'.jpg',quality:90})
      report.runs.push({width,height,scale,...state})
      console.log(width,scale,state.scroll,state.misses)
      assert.equal(state.focus,regional?'sailRoute':'1')
      assert.ok(state.ring)
      await page.keyboard.press('Shift+Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.pick),'1')
    }
    await page.close()
  }
  assert.deepEqual(report.errors,[])
  assert.ok(report.runs.every(s=>s.scroll[0]===0&&(!regional||s.scroll[1]===0)&&!s.misses.length))
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
