// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core164/watch'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1152),height:Number(process.env.HEIGHT||720)}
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
  if(process.env.CHECK_LABELS)await p.addInitScript(()=>{
    window.mapText=new Set()
    const fill=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(label,...args){
      if(this.canvas.id==='map')window.mapText.add(String(label))
      return fill.call(this,label,...args)
    }
  })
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
  const advance=async(rate,n,until)=>{
    await pause()
    await setRate(rate)
    for(let i=0;i<n;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
      if(until&&await until())break
    }
    await pause()
  }
  await pause()
  const count=()=>p.locator('#unitList button').count()
  const watch=()=>p.innerText('#watch')
  const capture=async name=>{
    log[name]={watch:await watch(),units:await p.innerText('#unitList'),reports:await p.innerText('#surveyStations'),clock:await p.innerText('#clock')}
    await shot(name)
  }
  const layout=async name=>{
    await tick(300)
    await shot(name)
    log[name]=await p.evaluate(()=>{
      const panel=document.querySelector('#battle')
      const r=panel.getBoundingClientRect()
      const rows=[...panel.querySelectorAll('#unitList button')]
      const controls=[...panel.querySelectorAll('#cameras button,#surveyStations button,#unitList button,#faults,[data-act=fire]')].filter(e=>e.offsetHeight)
      const clipped=controls.filter(el=>{
        const box=el.getBoundingClientRect()
        return box.bottom>r.bottom||box.top<r.top||box.right>r.right||box.left<r.left||
          !el.contains(document.elementFromPoint(box.x+box.width/2,box.bottom-3))
      }).map(el=>el.innerText)
      return {rows:rows.length,clipped,scroll:panel.scrollHeight-panel.clientHeight,
        heights:rows.map(e=>e.offsetHeight),wide:rows.filter(row=>[row,...row.children].some(el=>el.scrollWidth>el.clientWidth+1)).map(el=>el.innerText)}
    })
  }
  await capture('start')
  if(process.env.LAYOUT){
    await click('#toggleAhead')
    await layout('single')
    await click('#toggleAhead')
  }
  assert.equal(await count(),1)
  assert.match(await watch(),/your boat/i)
  await act('chart')
  if(process.env.LAYOUT){
    await tick(300)
    log.pauseLines=await p.locator('#hintText').evaluate(e=>e.getClientRects().length)
    await shot('paused')
  }
  if(process.env.CHECK_LABELS){
    await tick(300)
    const name=await p.innerText('#unitList button span')
    const labels=await p.evaluate(()=>Array.from(window.mapText))
    log.labels={name,marks:labels.filter(x=>/VIKING|EXIT|STEP 2|TRANSIT/i.test(x))}
    await shot('traffic')
    assert.equal(await p.innerText('#unitList button strong'),'Traffic')
    assert.ok(labels.some(x=>x.includes(name.toUpperCase())),name)
    assert.ok(labels.every(x=>!/STEP 2|TRANSIT/i.test(x)))
    assert.match(await p.innerText('[data-act=center]'),/Center on Sable/i)
    await click('#unitList button')
    await act('external')
    await tick(500)
    assert.match(await watch(),/your boat/i)
    await act('foeCam')
    await tick(300)
    await shot('crossing')
    log.trafficCamera=await watch()
    assert.ok(log.trafficCamera.toLowerCase().includes(name.toLowerCase()))
    await act('returnSable')
    await act('chart')
  }
  await click('#surveyStations [role=group] button:first-of-type')
  await tick(1000)
  assert.equal(await count(),1)
  assert.equal(await p.locator('#surveyStations button:disabled').count(),4)
  await advance(4,3)
  await capture('contact')
  assert.equal(await count(),2)
  await act('external')
  await click('#unitList button:first-child')
  await capture('observer')
  if(process.env.CHECK_HELM){
    const cam=p.locator('#cameras .active')
    const helm=await p.innerText('#helmMode')
    const accent=await cam.evaluate(el=>getComputedStyle(el).borderBottomColor)
    assert.match(helm,/Sable · Manual helm/i)
    assert.equal(accent,'rgb(239, 181, 103)')
    assert.equal(await p.innerText('[data-act=returnSable]'),'Return to Sable [Home]')
    Object.assign(log.observer,{helm,accent})
  }
  assert.match(await watch(),/observing ai/i)
  await p.keyboard.press('Home')
  assert.match(await watch(),/your boat/i)
  await click('#unitList button:first-child')
  await act('returnSable')
  assert.match(await watch(),/your boat/i)
  await click('#unitList button:first-child')
  await act('chart')
  await advance(32,6)
  await capture('expired')
  assert.equal(await count(),1)
  await act('external')
  assert.match(await watch(),/your boat/i)
  await act('chart')
  for(const n of [2,3,1,2]){
    const before=await count()
    await click('#surveyStations [role=group] button:nth-child('+n+')')
    await advance(4,3)
    assert.equal(await count(),before+1)
  }
  await capture('complete')
  if(process.env.CHECK_TIMERS){
    log.countdowns=await p.locator('#unitList time:visible').allInnerTexts()
    assert.deepEqual(log.countdowns.slice().sort(),['02:24','02:36','02:48','03:00'])
    const overflow=await p.locator('#unitList button').evaluateAll(rows=>rows.filter(r=>
      r.scrollWidth>r.clientWidth+1||Array.from(r.children).some(cell=>cell.scrollWidth>cell.clientWidth+1)
    ).map(r=>r.innerText))
    assert.deepEqual(overflow,[])
    assert.match(log.complete.reports,/All current/)
  }
  assert.equal(await p.locator('#surveyStations button:disabled').count(),4)
  if(process.env.LAYOUT){
    await act('external')
    await layout('full')
    await click('#toggleAhead')
    await layout('profile')
    if(process.env.LAYOUT==='check'){
      assert.equal(log.pauseLines,1)
      assert.equal(log.single.rows,1)
      assert.equal(log.profile.rows,5)
      for(const state of [log.single,log.full,log.profile]){
        assert.deepEqual(state.clipped,[])
        assert.deepEqual(state.wide,[])
      }
    }
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
