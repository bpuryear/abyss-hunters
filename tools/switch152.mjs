// BASELINE=1 BUILD=../Abyss-0.151.0.html OUT=/tmp/switch-old node tools/switch152.mjs
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const baseline=process.env.BASELINE==='1'
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'/tmp/switch152')
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const log={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(await readFile(build)).digest('hex'),frames:[],errors:[]}
try{
  const p=await browser.newPage({viewport,deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>log.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=key=>p.locator('[data-act='+key+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  const bergen=async()=>{
    await click('convoy')
    await p.click('[data-member=G2]:visible')
    assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
    await p.keyboard.press('v')
    await p.waitForSelector('#sea',{state:'hidden'})
  }
  await bergen()
  const map=p.locator('#map')
  await map.evaluate(async canvas=>{
    await document.fonts.ready
    const ctx=canvas.getContext('2d')
    const draw=ctx.fillText.bind(ctx),reset=ctx.setTransform.bind(ctx)
    ctx.setTransform=(...args)=>{
      window.labels=[]
      return reset(...args)
    }
    ctx.fillText=(text,x,y,...args)=>{
      if(/BERGEN|SABLE|CONVOY|FJORD|PUFFIN/i.test(text)){
        const pt=ctx.getTransform().transformPoint({x,y})
        window.labels.push({text,x:Math.round(pt.x),y:Math.round(pt.y)})
      }
      return draw(text,x,y,...args)
    }
  })
  async function capture(name){
    await p.mouse.move(3,3)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:83})
    const state=await map.evaluate(canvas=>({
      labels:window.labels,width:canvas.width,height:canvas.height,
      clock:document.querySelector('#clock').textContent,
      pressed:document.querySelector('[data-act=pair]').getAttribute('aria-pressed')
    }))
    assert.match(state.clock,/^00:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    log.frames.push({name,...state})
    console.log(name,state)
    return state
  }
  for(const mode of ['pair','hulls']){
    if(mode==='hulls'){
      await p.keyboard.press('v')
      await p.waitForSelector('#sea:visible')
      await bergen()
    }
    await click(mode)
    const before=await capture(mode)
    assert.equal(before.pressed,String(mode==='pair'))
    assert.ok(before.labels.some(l=>/BERGEN/i.test(l.text)))
    await p.keyboard.press('v')
    await p.waitForSelector('#sea:visible')
    assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
    await click('ownCam')
    assert.match(await p.innerText('#watch'),/WATCHING SABLE/i)
    await p.keyboard.press('v')
    await p.waitForSelector('#sea',{state:'hidden'})
    const after=await capture(mode+'-return')
    if(baseline){
      assert.notDeepEqual(after.labels,before.labels)
      assert.equal(after.pressed,'false')
    }else assert.deepEqual(after,before)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(resolve(out,'report.json'),JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
