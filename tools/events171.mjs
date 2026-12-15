// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core171/play'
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
  log.baseline=process.env.BUILD?.endsWith('Abyss-0.170.0.html')??false
  log.seed=1987
  // Pin only the departure draw so both captures follow identical traffic.
  await p.addInitScript(seed=>{
    const random=crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues=a=>{
      if(a instanceof Uint32Array&&a.length===1){a[0]=seed;return a}
      return random(a)
    }
  },log.seed)
  await p.reload()
  await act('quickCrossing')
  assert.ok(await p.isVisible('#map'))
  assert.match(await p.innerText('#hintText'),/Crossing #1987/)
  const notice='Return route changed to East exit.'
  const count=text=>text.split(notice).length-1
  assert.equal(count(await p.innerText('#game')),0)
  await p.keyboard.press('q')
  assert.ok(await p.isVisible('#passageReview'))
  await act('confirmPassage')
  await tick(300)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.equal(await p.isVisible('#passageReview'),false)
  await shot('switched')
  const visibleText=async selector=>await p.isVisible(selector)?p.innerText(selector):''
  log.chart={
    clock:await p.innerText('#clock'),
    report:await visibleText('#report'),
    history:await visibleText('#history'),
    hint:await visibleText('#hintText'),
    copies:count(await p.innerText('#game'))
  }
  await p.keyboard.press('k')
  await tick(300)
  assert.ok(await p.isVisible('#watchHistory'))
  await shot('watch')
  log.watch={clock:await p.innerText('#clock'),text:await visibleText('#allLog')}
  assert.match(log.chart.clock,/^00:00/)
  assert.equal(log.watch.clock,log.chart.clock)
  assert.equal(count(log.watch.text),1)
  assert.equal(log.chart.copies,log.baseline?2:1)
  if(!log.baseline){
    await p.keyboard.press('Escape')
    await tick(100)
    const newest=p.locator('#history [data-time]').first()
    assert.equal(await newest.getAttribute('data-time'),'0')
    await p.keyboard.press('Space')
    await tick(2000)
    await p.keyboard.press('Space')
    await tick(100)
    const clock=await p.innerText('#clock')
    assert.doesNotMatch(clock,/^00:00/)
    await newest.press('Space')
    assert.equal(await p.inputValue('#logClock'),'0')
    assert.equal(await p.innerText('#clock'),clock)
    await shot('review')
    await p.keyboard.press('Escape')
    await tick(125)
    assert.ok(await newest.evaluate(el=>el===document.activeElement))
    await newest.press('Enter')
    assert.equal(await p.inputValue('#logClock'),'0')
    await p.keyboard.press('Escape')
    await tick(125)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    await click("#history [data-time]:first-child")
    assert.equal(await p.inputValue('#logClock'),'0')
    await p.keyboard.press('Escape')
    await tick(125)
    await p.keyboard.press('k')
    const now=await p.inputValue('#logClock')
    assert.notEqual(now,'0')
    log.jump={clock,selected:0,latest:Number(now)}
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
