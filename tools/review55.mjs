// npm run offline && node tools/review55.mjs
// Check the course review at large UI scale without scrolling its controls into view.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'docs/evidence/core55')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  const errors=[],url='http://localhost/play'
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const click=id=>p.locator('[data-act='+id+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await click('menu')
  await click('settings')
  await p.selectOption('#scale','120')
  await click('close')
  const font=await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))
  assert.ok(Math.abs(font-19.2)<.1,'Expected 120% UI scale')
  await click('course')
  const clock=await p.innerText('#clock')
  assert.match(clock,/^00:00/)
  await p.evaluate(()=>{
    const ctx=document.querySelector('#map').getContext('2d')
    const fill=ctx.fillText.bind(ctx),start=ctx.setTransform.bind(ctx)
    ctx.setTransform=(...args)=>{window.labels=[];return start(...args)}
    ctx.fillText=(t,...args)=>{window.labels.push(t);return fill(t,...args)}
  })
  const fingerprint=()=>p.locator('#map').evaluate(async canvas=>{
    const bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
    if(window.startPixels){
      let different=0,max=0
      for(let i=0;i<bytes.length;i++){
        const d=Math.abs(bytes[i]-window.startPixels[i])
        if(d)different++
        max=Math.max(d,max)
      }
      window.diff={different,max}
    }else window.startPixels=bytes
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].join('-')
  })
  const original=await fingerprint()
  await click('waypoint')
  const map=await p.locator('#map').boundingBox()
  await p.mouse.click(map.x+.45*map.width,map.y+.53*map.height)
  const preview=p.locator('#panel[open] #detourPreview')
  await preview.waitFor()
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.screenshot({path:resolve(out,'large.png')})
  for(const action of ['close','confirmDetour']){
    const control=preview.locator('[data-act='+action+']')
    assert.ok(await control.isVisible()&&await control.isEnabled(),action+' unavailable')
    const fits=await control.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
        el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&
        [r.left+4,r.right-4,r.left+r.width/2].every(x=>[r.top+4,r.bottom-4,r.top+r.height/2]
          .every(y=>el.contains(document.elementFromPoint(x,y))))
    })
    assert.ok(fits,action+' clipped or covered at 120%')
  }
  assert.ok(await p.evaluate(()=>window.labels.some(t=>/^W1/.test(t))))
  assert.notEqual(await fingerprint(),original,'Preview should draw a proposed course')
  await p.keyboard.press('Escape')
  assert.ok(await preview.isHidden()&&await p.isVisible('[data-act=pause].active'))
  assert.equal(await p.innerText('#clock'),clock)
  assert.ok(await p.isHidden('[data-act=direct]'))
  const frames=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
  await frames()
  const same=await fingerprint()===original
  const restore=await p.evaluate(()=>({diff:window.diff,labels:window.labels.filter(t=>/^W1/.test(t))}))
  console.log('restored',same,restore)
  assert.deepEqual(restore.labels,[])
  assert.ok(same || restore.diff.different<=12,'Unexpected chart difference')
  await p.setViewportSize({width:1280,height:720})
  await click('fold')
  await click('waypoint')
  const full=await p.locator('#map').boundingBox()
  await p.mouse.click(full.x+.45*full.width,full.y+.53*full.height)
  await p.waitForSelector('#panel[open] [data-act=confirmDetour]')
  await p.screenshot({path:resolve(out,'folded.png')})
  const dock=await p.locator('#panel').boundingBox()
  assert.ok(dock.y>=full.y+full.height-1,'Folded review covers the chart')
  assert.ok(dock.y+dock.height<=721)
  await p.keyboard.press('Escape')
  assert.deepEqual(errors,[])
  console.log('PASS 1440 × 900 · 120% · paused preview and cancellation',build)
}finally{await browser.close()}
