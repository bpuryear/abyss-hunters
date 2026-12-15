// Compare downward orbit before and after advancing Open ocean. Override BUILD, OUT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core188/'+(process.env.BUILD?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900},drag={x:120,y:110}
const log={viewport,drag,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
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
  const start=await p.locator('[data-act=ocean]').boundingBox()
  await p.mouse.click(start.x+start.width/2,start.y+start.height/2)
  await p.mouse.move(1,1)
  await tick(150)
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function capture(name){
    await tick(350)
    await tick(350)
    const angle=await p.innerText('#viewRibbon b')
    const clock=await p.innerText('#clock')
    const paused=await p.isVisible('[data-act=pause].active')
    for(const selector of ['#game.bridge','#sea','#viewRibbon','#map','#helm','#clock'])assert.ok(await p.isVisible(selector),selector)
    assert.ok(paused)
    assert.match(angle,/^[0-9]{3}°$/)
    const range=await p.textContent('#range')
    const jpg=await p.screenshot({path:out+'/'+name+'.jpg',quality:84})
    log[name]={angle,clock,paused,range,bytes:jpg.length}
  }
  await capture('initial')
  const r=await p.locator('#sea').boundingBox()
  const x=r.x+r.width*.5,y=r.y+r.height*.4
  async function orbit(reverse=false){
    await p.mouse.move(reverse?x+drag.x:x,reverse?y+drag.y:y)
    await p.mouse.down()
    await p.mouse.move(reverse?x:x+drag.x,reverse?y:y+drag.y,{steps:5})
    await p.mouse.up()
    await p.mouse.move(1,1)
  }
  await orbit()
  await capture('orbit')
  assert.notEqual(log.orbit.angle,log.initial.angle)
  assert.equal(log.orbit.clock,log.initial.clock)
  assert.equal(log.orbit.range,log.initial.range)
  await p.keyboard.press('Space')
  await tick(1000)
  assert.ok(!await p.isVisible('[data-act=pause].active'))
  for(let i=0;i<7;i++)await tick(1000)
  await p.keyboard.press('Space')
  await capture('advanced')
  assert.notEqual(log.advanced.clock,log.initial.clock)
  assert.notEqual(log.advanced.range,log.initial.range)
  await orbit(true)
  await capture('returned')
  await orbit()
  await capture('repeated')
  assert.equal(log.repeated.clock,log.advanced.clock)
  assert.equal(log.repeated.range,log.advanced.range)
  assert.equal(log.repeated.angle,log.advanced.angle)
  assert.notEqual(log.returned.angle,log.repeated.angle)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
