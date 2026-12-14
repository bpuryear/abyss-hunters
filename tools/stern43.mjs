// Run from repository root with BUILD=dist/Abyss.html OUT=results/stern43 node tools/stern43.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/stern43')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await click('convoy')
  await p.click('[data-member=G2]')
  const clock=async()=>(await p.innerText('#clock')).slice(0,5)
  async function overhead(stamp,speed){
    await p.waitForSelector('[data-member=G2][aria-pressed=true]:visible')
    const row=await p.innerText('[data-member=G2]')
    assert.ok(row.includes(speed+' kn'),row)
    await click('photo')
    assert.equal(await p.textContent('#subject'),'Bergen')
    await p.selectOption('#orbit','overhead')
    const [file]=await Promise.all([p.waitForEvent('download'),click('capture')])
    await file.saveAs(resolve(out,'Bergen-'+stamp.replace(':','')+'.png'))
    assert.equal(await file.failure(),null)
    assert.equal(await clock(),stamp)
    console.log(stamp,row.replaceAll('\n',' '))
    await click('leavePhoto')
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  await overhead('00:00','9.0')
  await click('chart')
  await click('nextEvent')
  await p.waitForSelector('#inspectConvoy:visible')
  await p.click('#inspectConvoy')
  await overhead('02:12','8.5')
  // Run the water view continuously through slowdown, then hold the same camera.
  await p.evaluate(()=>{
    const button=document.querySelector('[data-act=pause]')
    const observer=new MutationObserver(()=>{
      if(document.querySelector('#clock').innerText.slice(0,5)>='02:32'){
        observer.disconnect()
        if(!button.classList.contains('active'))button.click()
      }
    })
    observer.observe(document.querySelector('#clock'),{childList:true,subtree:true})
    button.click()
  })
  await p.waitForFunction(()=>document.querySelector('#clock').innerText.startsWith('02:2'))
  await p.screenshot({path:resolve(out,'running.png')})
  await p.waitForSelector('[data-act=pause].active')
  await overhead('02:32','4.9')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
