// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core166/log'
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
  await shot('departure')
  const capture=async name=>{
    assert.ok(await p.isVisible('#reportDesk'))
    const rows=p.locator('#reportRows button')
    const count=await rows.count()
    assert.ok(count===1||name==='combined'&&count===2,name+' rows '+count)
    assert.ok(await rows.first().isVisible())
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const parts=p.locator('#reportDesk canvas,#reportDesk [data-sheet]')
    assert.equal(await parts.count(),6)
    const clipped=await parts.evaluateAll(els=>els.filter(el=>{
      const r=el.getBoundingClientRect()
      if(!r.width||!r.height)return true
      return [r.left+3,r.right-3].some(x=>[r.top+3,r.bottom-3].some(y=>
        !el.contains(document.elementFromPoint(x,y))))
    }).map(el=>el.dataset.sheet||'canvas'))
    assert.deepEqual(clipped,[],name+' clipping '+clipped)
    log[name]={clock:await p.innerText('#clock'),row:(await rows.allInnerTexts()).join(' / '),desk:await p.innerText('#reportDesk')}
    await shot(name)
  }
  await click('#surveyStations button:has-text("Radar")')
  await advance(4,3)
  await click('#openReports')
  await capture('first')
  await click('[data-sheet=Radar]')
  await click('#reportRows button')
  await capture('radar')
  assert.doesNotMatch(log.radar.row,/expired/i)
  await click('#closeReports')
  assert.equal(await p.isVisible('#reportDesk'),false)
  await advance(32,6)
  await click('#openReports')
  await capture('expired')
  assert.match(log.expired.desk,/expired/i)
  await click('[data-sheet=Sonar]')
  assert.equal(await p.locator('#reportRows button').count(),0)
  await click('#requestReport')
  assert.equal(await p.isVisible('#reportDesk'),false)
  await advance(4,3)
  await click('#openReports')
  await capture('combined')
  assert.match(log.combined.row,/Sonar/i)
  assert.match(log.combined.row+' '+await p.innerText('#reportHistory'),/Radar/i)
  await click('[data-sheet=Sonar]')
  await capture('sonar')
  assert.match(log.sonar.row,/Sonar/i)
  assert.doesNotMatch(log.sonar.row,/expired|Radar/i)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
