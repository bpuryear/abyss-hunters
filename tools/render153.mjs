// WIDTH, HEIGHT, BUILD and OUT override the standalone and capture paths.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const baseline=process.env.BASELINE==='1'
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'/tmp/render153')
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
  await p.waitForSelector('#lookDirection:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  // Camera easing approaches its final radius and angle at 10 per second.
  // Wait for the render loop even in slow software WebGL environments.
  const settle=()=>p.evaluate(()=>new Promise(done=>{
    let start,frames=0
    function raf(now){
      start??=now
      if(++frames>=5&&now-start>=1800)done()
      else requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
  }))
  async function capture(name){
    await settle()
    const state=await p.evaluate(()=>{
      const id=k=>document.getElementById(k)
      return {clock:id('clock').textContent,helm:['heading','speed','depth'].map(k=>id(k).value),
        photo:id('game').classList.contains('photo'),render:[id('sea').width,id('sea').height]}
    })
    assert.match(state.clock,/^00:00/)
    assert.equal(state.photo,name!=='opening')
    const image=await p.screenshot({path:resolve(out,name+'.png')})
    log.frames.push({name,...state,sha256:createHash('sha256').update(image).digest('hex')})
    assert.deepEqual(state.helm,log.frames[0].helm)
    console.log(name,state)
  }
  const x=Math.round(viewport.width*.42),y=Math.round(viewport.height*.45)
  async function orbit(dx,dy){
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+dx,y+dy)
    await p.mouse.up()
    await p.mouse.move(2,2)
  }
  await capture('opening')
  await click('photo')
  await p.waitForSelector('#game.photo')
  await p.mouse.move(x,y)
  await p.mouse.wheel(0,-560)
  await orbit(102,48)
  await capture('beam')
  await orbit(163,-38)
  await capture('stern')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(resolve(out,'report.json'),JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
