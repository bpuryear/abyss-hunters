// Orbit the paused exterior and return to the original view. Override BUILD, OUT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core182/'+(process.env.BUILD?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900},drag={x:120,y:55}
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
    assert.ok(paused&&await p.isVisible('#sea'))
    assert.match(angle,/^[0-9]{3}°$/)
    const jpg=await p.screenshot({path:out+'/'+name+'.jpg',quality:73})
    log[name]={angle,clock,paused,bytes:jpg.length}
  }
  await capture('initial')
  const r=await p.locator('#sea').boundingBox()
  const x=r.x+r.width*.5,y=r.y+r.height*.4
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+drag.x,y+drag.y,{steps:5})
  await p.mouse.up()
  await p.mouse.move(1,1)
  await capture('orbit')
  assert.notEqual(log.orbit.angle,log.initial.angle)
  assert.equal(log.orbit.clock,log.initial.clock)
  await p.keyboard.press('p')
  await tick(350)
  assert.ok(await p.isVisible('#photoTools'))
  await p.screenshot({path:out+'/photo.jpg',quality:73})
  await p.keyboard.press('Escape')
  await tick(350)
  assert.ok(!await p.isVisible('#photoTools'))
  assert.equal(await p.innerText('#viewRibbon b'),log.orbit.angle)
  log.photoRoundTrip=true
  await p.mouse.move(x+drag.x,y+drag.y)
  await p.mouse.down()
  await p.mouse.move(x,y,{steps:5})
  await p.mouse.up()
  await p.mouse.move(1,1)
  await capture('returned')
  assert.equal(log.returned.clock,log.initial.clock)
  const delta=Math.abs(parseInt(log.returned.angle,10)-parseInt(log.initial.angle,10))
  log.returnErrorDegrees=Math.min(delta,360-delta)
  assert.ok(log.returnErrorDegrees<=2,'Returned view differs by '+log.returnErrorDegrees+'°')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
