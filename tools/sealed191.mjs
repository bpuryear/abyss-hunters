// Compare with BUILD=../Abyss-0.190.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core191/before':'docs/evidence/core191/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const baseline=process.env.BUILD?.endsWith('Abyss-0.190.0.html')??false
const log={viewport,baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const act=name=>click('[data-act='+name+']')
  const key=async k=>{await p.keyboard.press(k);await tick(150)}
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:82})
  await act('menu')
  await act('newBattle')
  // Pin only the Sealed watch departure. Both dense index draws map to seed 15.
  await p.evaluate(()=>{
    const original=crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues=a=>{
      if(a instanceof Uint32Array&&a.length===1){a[0]=5;return a}
      return original(a)
    }
  })
  await act('nextWatch')
  await p.evaluate(()=>{delete crypto.getRandomValues})
  await act('menu')
  log.departure=await p.innerText('#panel')
  assert.match(log.departure,/Scenario ID 15\b/)
  await act('close')
  async function record(name,exit){
    await tick(150)
    const state=log[name]={
      clock:await p.innerText('#clock'),
      paused:await p.isVisible('[data-act=pause].active'),
      mode:await p.textContent('#helmMode'),
      exit:await p.locator('#mainLane small,#alternateLane small').allTextContents(),
      shortcut:await p.isVisible('[data-act=watchHelm], [aria-keyshortcuts="A"]'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')}
    }
    assert.equal(await p.isVisible('#panel[open]'),false,name)
    assert.ok(state.paused&&await p.isVisible('#map'),name)
    assert.match(state.clock,name==='sailed'?/^00:06 /:/^00:00 /)
    assert.equal(state.exit.findIndex(s=>s.includes('◆')),exit,name)
    if(!baseline){
      assert.equal(state.shortcut,false,name)
      assert.match(state.mode,/manual helm/i,name)
    }
  }
  await record('initial',0)
  await shot('initial')
  assert.match(log.initial.mode,/manual helm/i)
  await key('q')
  assert.ok(await p.isVisible('#passageReview'))
  log.dialog=await p.innerText('#passageReview')
  if(!baseline){
    assert.equal(log.dialog.match(/\d+\.\d{2}\s*km/g)?.length,2)
    assert.doesNotMatch(log.dialog,/No ETA|Auto helm/)
  }
  await shot('exit')
  await key('Escape')
  await record('cancelled',0)
  assert.deepEqual(log.cancelled,log.initial)
  await key('q')
  assert.ok(await p.isVisible('#passageReview'))
  await act('confirmPassage')
  await record('confirmed',1)
  await shot('confirmed')
  if(!baseline){
    assert.deepEqual(log.confirmed.orders,log.initial.orders)
    await key('a')
    await record('afterA',1)
    assert.deepEqual(log.afterA,log.confirmed)
    await click('#headingControls button:last-child')
    await record('heading',1)
    const initial=log.initial.orders
    assert.deepEqual(log.heading.orders,{...initial,heading:String((Number(initial.heading)+1)%360)})
    await click('#speedControls button:last-child')
    await record('speed',1)
    assert.deepEqual(log.speed.orders,{...log.heading.orders,speed:String(Number(initial.speed)+1)})
    await click('#depthControls button:last-child')
    await record('depth',1)
    assert.deepEqual(log.depth.orders,{...log.speed.orders,depth:String(Number(initial.depth)+1)})
    await shot('manual')
    await p.locator('#depthControls button:last-child').blur()
    await key('Space')
    for(let i=0;i<6;i++)await tick(1000)
    await key('Space')
    await record('sailed',1)
    assert.deepEqual(log.sailed.orders,log.depth.orders)
    await shot('sailed')
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
