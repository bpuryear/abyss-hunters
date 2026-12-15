// Vite build only. BASELINE=1 records the previous behavior without requiring the fixes.
import {chromium} from 'playwright-core'
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const out=resolve(process.env.OUT||'/tmp/launch139')
await mkdir(out,{recursive:true})
const dist=resolve(process.env.DIST||'dist')
const paths=['index.html','atlantic.png',...(await readdir(resolve(dist,'assets'))).map(x=>'assets/'+x)]
const files=new Map(await Promise.all(paths.map(async x=>['/'+x,await readFile(resolve(dist,x))])))
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff':'font/woff','.woff2':'font/woff2','.png':'image/png'}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),viewport:{width:1280,height:720},delayMs:3200,errors:[],cases:[],sources:{}}
try{
  for(const action of ['chart','none','pause']){
    const selectChart=action==='chart'
    const p=await browser.newPage({viewport:report.viewport})
    p.setDefaultTimeout(60000)
    let release
    const block=new Promise(r=>release=r)
    const pattern=/\/assets\/ocean-[^/]+\.js$/
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',async r=>{
      const path=new URL(r.request().url()).pathname
      const body=files.get(path)
      if(!body)return r.abort()
      if(path.endsWith('.js'))report.sources[path]=createHash('sha256').update(body).digest('hex')
      if(pattern.test(path))await block
      return r.fulfill({body,contentType:types[extname(path)]})
    })
    await p.goto('http://localhost/index.html')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const read=()=>p.evaluate(()=>({clock:document.querySelector('#clock').innerText.slice(0,5),sea:!!document.querySelector('#sea').getClientRects().length,paused:document.querySelector('[data-act=pause]').classList.contains('active')}))
    const chunk=p.waitForRequest(r=>pattern.test(r.url()))
    await p.keyboard.press('Enter')
    await chunk
    await p.waitForSelector('#game:visible')
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await p.waitForTimeout(report.delayMs)
    const held=await read()
    if(action==='pause')await p.keyboard.press('Space')
    if(selectChart)await p.locator('[data-act=chart]').click()
    await p.evaluate(()=>{
      window.firstSea=null
      const sea=document.querySelector('#sea')
      new MutationObserver(()=>{
        if(!sea.hidden)window.firstSea??=document.querySelector('#clock').innerText.slice(0,5)
      }).observe(sea,{attributes:true,attributeFilter:['hidden']})
    })
    const loaded=p.waitForResponse(r=>pattern.test(r.url()))
    release()
    await (await loaded).finished()
    if(!selectChart)await p.waitForSelector('#sea:visible')
    await p.waitForTimeout(1600)
    if(action!=='pause')await p.waitForFunction(()=>document.querySelector('#clock').innerText.slice(0,5)>'00:00')
    const end=await read()
    const firstSea=await p.evaluate(()=>window.firstSea)
    const result={action,selectChart,held,firstSea,end}
    report.cases.push(result)
    console.log(result)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!process.env.BASELINE)for(const {action,selectChart,held,firstSea,end} of report.cases){
    assert.equal(held.clock,'00:00')
    assert.equal(held.sea,false)
    assert.equal(firstSea,selectChart?null:'00:00')
    assert.equal(end.sea,!selectChart)
    assert.equal(end.paused,action==='pause')
    if(action==='pause')assert.equal(end.clock,'00:00')
    else assert.ok(end.clock>'00:00')
  }
  report.pass=process.env.BASELINE?'baseline only':true
}finally{
  await writeFile(resolve(out,'launch.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
