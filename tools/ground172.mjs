// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const audit=process.env.AUDIT==='1',baseline=process.env.BUILD?.endsWith('0.172.0.html')
const exterior=process.env.EXTERIOR==='1'
const out=process.env.OUT||'docs/evidence/core172/'+(exterior?'exterior':'play')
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
  await pause()
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  await click('#toggleAhead')
  const depth=p.locator('#depth')
  await depth.press('End')
  await depth.blur()
  await tick(125)
  assert.equal(await depth.inputValue(),'220')
  assert.ok(await p.isVisible('#aheadGraph svg'))
  assert.ok(await p.isVisible('#helmColumn'))
  const read=()=>p.evaluate(()=>{
    const text=sel=>document.querySelector(sel).innerText
    const clock=text('#clock').slice(0,5)
    const [minute,second]=clock.split(':').map(Number)
    const warning=document.querySelector('#clearance')
    return {warning:warning.hidden?'':warning.innerText,hint:text('#hintText'),clock,t:60*minute+second,depth:text('#depthVal'),helm:text('#helmColumn'),
      alert:text('#aheadAlert'),cursor:text('#depthAhead div:last-child strong'),
      profile:[...document.querySelectorAll('#depthAhead output')].map(el=>el.innerText)}
  })
  log.ordered=await read()
  assert.equal(log.ordered.t,0)
  const match=log.ordered.alert.match(/^Grounding · \+(\d+):(\d+)$/)
  assert.ok(match,log.ordered.alert)
  const due=log.predicted=60*Number(match[1])+Number(match[2])
  assert.ok(due>1&&due<=360)
  assert.equal(log.ordered.profile[2],'0 m')
  if(exterior){
    await click('[data-rate="8"]')
    const advance=async n=>{
      if(await paused())await p.keyboard.press('Space')
      for(let i=0;i<n;i++)await tick(1000)
      await pause()
    }
    await advance(Math.floor((due-1)/8))
    await click('[data-rate="1"]')
    let left=due-1-(await read()).t
    if(left>0)await advance(left)
    await act('external')
    await p.waitForFunction(()=>document.querySelector('#game.exterior')&&document.querySelector('#sea').width>300,null,{polling:200})
    await tick(500)
    await tick(300)
    log.approach=await read()
    assert.equal(log.approach.t,due-1)
    await shot('approach')
    await advance(1)
    await tick(500)
    log.grounded=await read()
    assert.equal(log.grounded.t,due)
    assert.match(log.grounded.helm,/Grounded/)
    log.status=await p.innerText('#watch')
    assert.match(log.status,/Damaged/i)
    assert.doesNotMatch(log.status,/All clear/i)
    await shot('grounded')
  }else{
    await shot('ordered')
    // Check every rendered second, so an early impact followed by a
    // second contact at the predicted instant cannot pass the test.
    log.checked=0
    for(let t=1;t<=due;t++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
      const state=await read()
      assert.equal(state.t,t)
      if(t<due)assert.doesNotMatch(state.helm,/Grounded/)
      if(t===due-1){
        log.approach=state
        assert.equal(state.alert,'Grounding · +0:01')
        await shot('approach')
      }
      if(t===due){
        await pause()
        log.grounded=state
        assert.match(state.helm,/Grounded/)
        assert.equal(state.alert,'Grounding · Now')
        assert.equal(state.depth,log.ordered.cursor.split('Depth ')[1])
        assert.deepEqual(state.profile,log.ordered.profile)
        await shot('grounded')
      }
      log.checked++
    }
  }
  if(audit){
    if(!exterior){
      await act('waypoint')
      log.plot=await read()
      assert.match(log.plot.hint,/preview W1/)
      assert.equal(log.plot.t,due)
      await shot('plot')
    }
    if(!baseline){
      assert.match(log.approach.warning,/Grounding in 00:01/)
      assert.match(log.grounded.warning,/Grounded/)
      assert.doesNotMatch(log.grounded.hint,/scraping|Grounded/)
      if(log.plot)assert.equal(log.plot.warning,log.grounded.warning)
      const layout=await p.evaluate(()=>['#helmColumn','#depthAhead>div:last-child','#clearance'].map(sel=>{
        const el=document.querySelector(sel)
        return [sel,el.scrollWidth-el.clientWidth]
      }))
      log.overflow=layout
      assert.ok(layout.every(([,n])=>n<=1),JSON.stringify(layout))
    }
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
