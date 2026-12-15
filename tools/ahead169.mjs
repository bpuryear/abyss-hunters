// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core169/play'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text());log.errors.push(m.text())}});await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('ocean')
  await tick(250)
  const paused=()=>p.isVisible('[data-act=pause].active')
  const pause=async()=>{if(!await paused())await p.keyboard.press('Space')}
  const setRate=async rate=>{
    const selector='[data-rate="'+rate+'"]'
    if(await p.isVisible(selector))return click(selector)
    for(let i=0;i<6;i++){
      if(await p.innerText('[data-act=rate]')===rate+'×')return
      await act('rate')
    }
    assert.fail('Time control did not reach '+rate+'×')
  }
  const advance=async(rate,n)=>{
    await pause()
    await setRate(rate)
    for(let i=0;i<n;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
    }
    await pause()
  }
  await pause()
  await act('chart')
  log.baseline=process.env.BUILD?.endsWith('Abyss-0.168.0.html')??false
  const depth=p.locator('#depth')
  const capture=async name=>{
    assert.ok(await paused())
    assert.ok(await p.isVisible('#map'))
    const state={clock:await p.innerText('#clock'),order:await depth.inputValue(),depth:await p.innerText('#depthVal')}
    if(!log.baseline){
      assert.ok(await p.isVisible('#depthAhead'))
      assert.ok(await p.isVisible('#aheadGraph'))
      state.profile=await p.innerText('#depthAhead')
    }
    log[name]=state
    await shot(name)
  }
  if(!log.baseline)await click('#toggleAhead')
  await capture('open')
  if(!log.baseline){
    const graph=await p.locator('#aheadGraph').boundingBox()
    assert.ok(graph.x>=0&&graph.y>=0&&graph.x+graph.width<=viewport.width+1&&graph.y+graph.height<=viewport.height+1)
    await p.mouse.move(graph.x+graph.width*.6,graph.y+graph.height*.5)
    await tick(125)
    await capture('hover')
    assert.notEqual(log.hover.profile,log.open.profile)
    const slider=p.locator('#aheadGraph')
    await slider.press('Home')
    await slider.press('ArrowRight')
    assert.equal(await slider.getAttribute('aria-valuenow'),'1')
    await slider.blur()
    await p.mouse.move(2,2)
    await tick(125)
  }
  assert.ok(await depth.isVisible())
  await depth.press('End')
  await tick(125)
  await capture('ordered')
  assert.equal(log.ordered.clock,log.open.clock)
  assert.equal(log.ordered.depth,log.open.depth)
  assert.notEqual(log.ordered.order,log.open.order)
  assert.equal(log.ordered.order,await depth.getAttribute('max'))
  if(!log.baseline)assert.notEqual(log.ordered.profile,log.open.profile)
  if(!log.baseline)assert.match(log.ordered.profile,/Grounding/)
  if(!log.baseline)assert.match(log.ordered.profile,/Loss risk \+3:56/)
  await depth.blur()
  await advance(2,15)
  await capture('underway')
  assert.match(log.underway.clock,/^00:30 /)
  assert.notEqual(log.underway.depth,log.ordered.depth)
  if(!log.baseline){
    await click('#toggleAhead')
    assert.equal(await p.isVisible('#depthAhead'),false)
    assert.ok(await p.isVisible('#map'))
    assert.ok(await paused())
    await shot('closed')
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
