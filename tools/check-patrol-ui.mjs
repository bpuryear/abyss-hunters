import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const dir=process.env.OUT||'results/patrol-ui'
await mkdir(dir,{recursive:true})
try{
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const files={
    '/examples/patrol-ui.html':process.env.STUDY||'docs/examples/patrol-ui.html',
    '/evidence/ui203/busy-chart.jpg':'docs/evidence/ui203/busy-chart.jpg'
  }
  await p.route('**/*',r=>{
    const path=files[new URL(r.request().url()).pathname]
    return path?r.fulfill({path}):r.abort()
  })
  await p.goto('http://localhost/examples/patrol-ui.html')
  for(const width of [1280,1152,1440,390,320]){
    await p.setViewportSize({width,height:720})
    await p.click('#base')
    assert.ok(await p.isVisible('#before img'))
    await p.locator('#before img').evaluate(img=>img.decode())
    await p.click('#new')
    await p.mouse.move(0,0)
    await p.screenshot({path:dir+'/'+width+'.jpg',quality:85,fullPage:true})
    const checks=await p.evaluate(()=>{
      const boxes=[...document.querySelectorAll('#art span')].map(e=>e.getBoundingClientRect())
      const overlap=boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
      const words=document.querySelector('#prototype').innerText.split(/\s+/).filter(w=>/[a-z]/i.test(w))
      return {width:document.documentElement.scrollWidth,overlap,words:words.length}
    })
    console.log(width,checks)
    assert.ok(checks.width<=width&&!checks.overlap)
    for(const b of await p.locator('[data-page]').all()){
      await b.click()
      assert.ok(await p.isVisible('dialog[open]'))
      assert.ok(await p.locator('#close').evaluate(el=>el===document.activeElement))
      await p.keyboard.press('Escape')
      assert.ok(await b.evaluate(el=>el===document.activeElement))
    }
    await p.keyboard.press('k')
    assert.equal(await p.innerText('#title'),'Watch log')
    await p.click('#close')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
