// Run from repository root with BUILD=dist/Abyss.html OUT=results/tanker41 node tools/seaTanker41.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/tanker41')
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
  const capture=name=>p.screenshot({path:resolve(out,name+'.png')})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.locator('[data-act=ocean]:visible').evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('[data-act=pause].active')
  const ship=p.locator('[data-unit=C05]')
  await ship.click()
  const label=await ship.innerText()
  assert.match(label,/Boris Chilikin/i)
  const stamp=await p.innerText('#clock')
  assert.match(stamp,/^00:00/)
  async function shot(name){
    await p.mouse.move(2,2)
    await p.evaluate(async()=>{
      await document.fonts.ready
      const start=performance.now()
      do{await new Promise(requestAnimationFrame)}while(performance.now()-start<1300)
      for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
    })
    assert.equal(await ship.getAttribute('aria-pressed'),'true')
    assert.match(await p.innerText('#watch'),/Kelda/i)
    assert.equal(await p.innerText('#clock'),stamp)
    await capture(name)
    console.log(name,stamp,await p.innerText('#watch'))
  }
  await shot('opening')
  async function turn(dx,dy){
    await p.mouse.move(650,230)
    await p.mouse.down()
    await p.mouse.move(650+dx,230+dy)
    await p.mouse.up()
  }
  await turn(102,0)
  await shot('beam')
  await turn(-95,96)
  await shot('deck')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
