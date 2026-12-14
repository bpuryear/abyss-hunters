// BUILD=../Abyss-0.42.0.html OUT=results/contact42 node tools/contact43.mjs
// One browser, one view. Advance the browser clock by exact one-second
// intervals between stills. This samples water contact, not frame rate.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/contact43')
await mkdir(out,{recursive:true})
const html=await readFile(build)
const manifest={sha256:createHash('sha256').update(html).digest('hex'),samples:[]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/contact'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    document.querySelector('[data-act=pause]').click()
  })
  await page.waitForSelector('#sea:visible')
  const click=a=>page.locator('[data-act='+a+']:visible').last().click()
  await click('convoy')
  await page.locator('[data-member=G2]:visible').click()
  await page.mouse.move(3,3)
  // Freeze wall time only after the initial scene has loaded.
  await page.clock.pauseAt(new Date('2026-01-01T01:00:00Z'))
  const control=a=>page.locator('[data-act='+a+']').evaluate(b=>b.click())
  for(const second of [0,1,2]){
    if(second){
      await control('leavePhoto')
      await control('pause')
      await page.clock.fastForward(1000)
      await control('pause')
    }
    await control('photo')
    await page.locator('#orbit').evaluate(el=>{
      el.value='beam'
      el.dispatchEvent(new Event('change',{bubbles:true}))
    })
    await page.clock.fastForward(50)
    const state=await page.evaluate(()=>({
      subject:document.querySelector('#subject').textContent,
      time:document.querySelector('#clock').textContent.slice(0,5),
      pose:document.querySelector('#orbit').value,
      speed:document.querySelector('[data-member=G2] small').textContent
    }))
    assert.equal(state.subject,'Bergen')
    assert.equal(state.time,'00:0'+second)
    assert.equal(state.pose,'beam')
    assert.equal(state.speed,"9.0 kn")
    const file='bergen-'+second+'.png'
    await page.screenshot({path:resolve(out,file)})
    console.log(file,state)
    manifest.samples.push({...state,file})
  }
  assert.deepEqual(errors,[])
  await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
}finally{await browser.close()}
