// From project root: node tools/live-water46.mjs
// Optional: QUALITY=economy|adaptive BUILD=dist/Abyss.html OUT=results/live-water46
// Capture the composited live viewport. Pause and photo mode can change the
// drawing buffer, so neither is used to take the screenshot.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/live-water46')
const modes=['economy','adaptive']
const quality=process.env.QUALITY
if(quality)assert.ok(modes.includes(quality),'QUALITY must be economy or adaptive')
const viewport={width:1280,height:720}
const body=await readFile(build)
const sha256=createHash('sha256').update(body).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const mode of quality?[quality]:modes){
    const page=await browser.newPage({viewport,deviceScaleFactor:1})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    const url='http://localhost/play'
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await page.goto(url)
    const act=key=>page.locator('[data-act='+key+']:visible').last()
    await act('settings').click()
    await page.selectOption('#quality',mode)
    assert.equal(await page.inputValue('#quality'),mode)
    await act('close').click()
    // Pause synchronously on launch so both cameras start on the same tick.
    await act('ocean').evaluate(button=>{
      button.click()
      const pause=document.querySelector('[data-act=pause]')
      if(!pause.classList.contains('active'))pause.click()
    })
    await page.waitForSelector('#sea:visible')
    await act('convoy').click()
    await page.waitForSelector('[data-member=G1][aria-pressed=true]:visible')
    assert.match(await page.innerText('#watch'),/watching fjord/i)
    assert.match(await page.innerText('#clock'),/^00:00/)
    await page.mouse.move(1,1)
    const frames=await page.evaluate(async()=>{
      await document.fonts.ready
      const pause=document.querySelector('[data-act=pause]')
      if(!pause.classList.contains('active'))throw Error('Expected paused setup')
      const sea=document.querySelector('#sea'),clock=document.querySelector('#clock')
      const frames=[]
      pause.click()
      for(let i=0;i<8;i++){
        const t=await new Promise(requestAnimationFrame)
        if(pause.classList.contains('active')||sea.hidden||document.querySelector('dialog[open]'))
          throw Error('Live exterior interrupted')
        frames.push({t,width:sea.width,height:sea.height,clock:clock.innerText})
      }
      return frames
    })
    // Request capture immediately after frame eight. The compositor can advance
    // before readback, so also report the post-capture buffer and clock.
    const path=resolve(out,'Fjord-'+mode)
    await page.screenshot({path:path+'.png'})
    const after=await page.evaluate(()=>{
      const sea=document.querySelector('#sea')
      return {width:sea.width,height:sea.height,clock:document.querySelector('#clock').innerText,
        subject:document.querySelector('#watch').innerText,
        paused:!!document.querySelector('[data-act=pause].active'),
        contextLost:sea.getContext('webgl2').isContextLost()}
    })
    await writeFile(path+'.json',JSON.stringify({mode,viewport,sha256,frames,after,errors},null,2)+'\n')
    assert.deepEqual(errors,[])
    assert.match(after.subject,/watching fjord/i)
    assert.equal(after.paused,false)
    assert.equal(after.contextLost,false)
    for(const f of [...frames,after]){
      assert.ok(f.width>0&&f.height>0&&f.width<=viewport.width)
      if(mode==='economy')assert.equal(f.width,480)
    }
    console.log(path+'.png',frames.at(-1),after)
    await page.close()
  }
}finally{await browser.close()}
