// BUILD=dist/Abyss.html node tools/quality45.mjs
// Exercise the packaged settings, actual WebGL drawing buffer and photo export.
// Callback statistics here are UI checks only, never a hardware benchmark.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({
  executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  page.setDefaultTimeout(60000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await page.goto(url)
  const click=action=>page.locator('[data-act='+action+']:visible').last().click()
  const quality=page.locator('#quality')
  await click('settings')
  assert.equal(await quality.inputValue(),'balanced')
  const modes=await quality.locator('option').evaluateAll(options=>options.map(o=>o.value))
  assert.deepEqual(modes.sort(),['adaptive','balanced','economy','high'])
  await page.check('#statsOn')
  for(const mode of ['high','economy','balanced','adaptive']){
    await quality.selectOption(mode)
    await page.reload()
    await click('settings')
    assert.equal(await quality.inputValue(),mode)
    assert.ok(await page.isChecked('#statsOn'))
    console.log('persisted',mode)
  }
  await click('close')
  // Pause inside the launch event turn to avoid advancing the simulated clock.
  await page.locator('[data-act=ocean]').evaluate(button=>{
    button.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await page.waitForSelector('#sea:visible')
  async function verify(label,moving=false){
    await page.waitForFunction(live=>{
      const sea=document.querySelector('#sea')
      const paused=document.querySelector('[data-act=pause]').classList.contains('active')
      const stats=document.querySelector('#stats')
      const status=stats.textContent.trim()
      if(live)return !paused&&sea.width>0&&sea.width<=1080&&sea.height>0&&
        !stats.hidden&&/\d[\d.]*\s*FPS/i.test(status)&&!/paused|suspended/i.test(status)
      return paused&&sea.width===sea.clientWidth&&sea.height===sea.clientHeight&&
        /paused|suspended/i.test(status)&&!/FPS/i.test(status)
    },moving)
    const state=await page.evaluate(()=>{
      const sea=document.querySelector('#sea')
      const gl=sea.getContext('webgl2')
      const stats=document.querySelector('#stats')
      return {width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
        clientWidth:sea.clientWidth,clientHeight:sea.clientHeight,
        stats:stats.hidden?'hidden':stats.textContent,clock:document.querySelector('#clock').textContent}
    })
    // The live stage excludes the top bar and helm. Photo fills 100dvh.
    assert.equal(state.clientWidth,1280)
    assert.ok(state.clientHeight>0&&state.clientHeight<=720)
    assert.ok(Math.abs(state.width*state.clientHeight/state.clientWidth-state.height)<=1,label+' aspect')
    if(moving)assert.ok(state.width>0&&state.width<=1080)
    else assert.deepEqual([state.width,state.height],[state.clientWidth,state.clientHeight])
    if(label==='photo')assert.equal(state.clientHeight,720)
    if(label==='opening pause')assert.match(state.clock,/^00:00/)
    console.log(label,state)
  }
  await verify('opening pause')
  await click('pause')
  await verify('moving',true)
  await click('pause')
  await verify('manual pause')
  // Enter photo directly from a moving view, not an already native pause.
  await click('pause')
  await verify('resumed',true)
  await click('photo')
  await page.waitForSelector('#photoTools:visible')
  await verify('photo')
  const [download]=await Promise.all([page.waitForEvent('download'),click('capture')])
  const png=await readFile(await download.path())
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1280,720])
  await click('leavePhoto')
  await verify('photo exit',true)
  assert.deepEqual(errors,[])
  console.log('PASS',build)
}finally{await browser.close()}
