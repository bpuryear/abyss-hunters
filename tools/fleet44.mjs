// Run from repository root with BUILD=dist/Abyss.html OUT=results/fleet44 node tools/fleet44.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/fleet44')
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
  for(const [id,name,poses] of [['G1','Fjord',['beam','quarter']],['G2','Bergen',['beam','quarter','overhead']],['G3','Puffin',['beam','quarter']]]){
    if(id!=='G1')await p.click('[data-member='+id+']')
    await click('photo')
    assert.equal(await p.textContent('#subject'),name)
    for(const pose of poses){
      await p.selectOption('#orbit',pose)
      assert.equal(await p.inputValue('#orbit'),pose)
      if(id==='G3'){
        // Drive both poses to the nearest orbit stop and let zoom settle.
        await p.mouse.move(640,360)
        await p.mouse.wheel(0,-1000)
        await p.waitForFunction(()=>document.querySelector('#orbit').value==='free')
        await p.waitForTimeout(1600)
      }
      // Save PNG forces a fresh native frame with no menu overlays.
      const [file]=await Promise.all([p.waitForEvent('download'),click('capture')])
      await file.saveAs(resolve(out,id+'-'+pose+'.png'))
      assert.equal(await file.failure(),null)
      assert.match(await p.textContent('#clock'),/^00:00/)
      console.log(id,name,pose,file.suggestedFilename())
    }
    await click('leavePhoto')
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
