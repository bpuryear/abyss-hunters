// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core168/seek'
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
  const capture=async name=>{
    log[name]={clock:await p.innerText('#clock'),stations:await p.innerText('#surveyStations'),units:await p.innerText('#unitList'),hint:await p.innerText('#hintText'),paused:await paused()}
    console.log(name,log[name].clock,log[name].hint)
    await shot(name)
  }
  await capture('departure')
  assert.match(log.departure.clock,/^00:00/)
  const baseline=out.endsWith('/before')
  const seek=async()=>{
    await act('nextEvent')
    for(let i=0;i<45&&!await paused();i++)await tick(1000)
    assert.ok(await paused())
    return (await p.innerText('#clock')).slice(0,5)
  }
  for(const [station,t] of [['Radar','00:12'],['Sonar','00:24']]){
    await click('#surveyStations button:has-text("'+station+'")')
    await seek()
    await capture(station)
    assert.ok(log[station].paused)
    if(baseline&&station==='Radar'&&log[station].clock.slice(0,5)>t)break
    assert.equal(log[station].clock.slice(0,5),t)
    assert.ok(log[station].stations.includes(station))
    assert.equal(await p.locator('#unitList button').count(),station==='Radar'?2:3)
  }
  if(!baseline){
    log.stops=[]
    for(const [name,t,count] of [['RadarExpired','03:12',2],['SonarExpired','03:24',1]]){
      let stop
      do{
        stop=await seek()
        log.stops.push({stop,hint:await p.innerText('#hintText')})
      }while(stop<t&&log.stops.length<20)
      await capture(name)
      assert.equal(stop,t)
      assert.equal(await p.locator('#unitList button').count(),count)
    }
    if(process.env.RECENT){
      const row=p.locator('#history [data-time]').first()
      assert.equal(await row.getAttribute('data-time'),'204')
      assert.match(await row.innerText(),/expired/i)
      assert.equal(await p.isVisible('#report'),false)
      assert.equal(await p.isVisible('#surveyStations output'),false)
      await row.press('Enter')
      assert.equal(await p.inputValue('#logClock'),'204')
      await p.keyboard.press('Escape')
      await tick(125)
    }
    await p.keyboard.press('k')
    await tick(250)
    assert.ok(await p.isVisible('#watchHistory'))
    log.entries=await p.locator('#allLog > *').evaluateAll(rows=>rows.map(row=>({
      time:Number(row.dataset.time),text:row.innerText
    })))
    if(process.env.RECENT){
      log.preview=await p.locator('#history [data-time]').evaluateAll(rows=>rows.map(r=>({
        time:Number(r.dataset.time),text:r.textContent
      })))
      assert.deepEqual(log.preview,log.entries.slice(0,8))
    }
    await shot('watchLog')
    const row=p.locator('#allLog [data-time="12"]').first()
    await row.focus()
    await row.press('Enter')
    assert.equal(await p.inputValue('#logClock'),'12')
    assert.equal(await p.innerText('#clock'),log.SonarExpired.clock)
    assert.equal(await row.getAttribute('aria-pressed'),null)
    assert.match(await row.getAttribute('aria-label'),/^Review 00:12 /)
    assert.ok(await row.evaluate(el=>el===document.activeElement&&el.classList.contains('reviewTime')))
    for(const [t,pattern] of [[12,/Radar/i],[24,/Sonar/i],[192,/expir/i],[204,/expir/i]]){
      assert.ok(log.entries.some(r=>r.time===t&&pattern.test(r.text)),'Missing Watch log event at '+t+' s')
    }
  }
  assert.deepEqual(log.errors,[])
  log.baseline=baseline
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
