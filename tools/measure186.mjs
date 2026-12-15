// Regional chart measurements must never issue helm orders. Override BUILD, OUT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core186/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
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

  await p.keyboard.press('v')
  const map=p.locator('#map'),measure='[data-act=measure]',clear='[data-act=clearMeasure]'
  async function record(name){
    await tick(200)
    const state=log[name]={
      paused:await p.isVisible('[data-act=pause].active'),
      clock:await p.innerText('#clock'),
      mode:await p.textContent('#helmMode'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')},
      review:await p.isVisible('#detourPreview'),
      length:await p.isVisible('#measureLength')?await p.innerText('#measureLength'):'',
      button:await p.innerText(measure),
      active:await p.getAttribute(measure,'aria-pressed'),
      clear:await p.isVisible(clear)
    }
    assert.ok(state.paused&&await map.isVisible()&&!await p.isVisible('#game.exterior'),name)
    assert.ok(!state.review&&!await p.isVisible('#panel[open]'),name)
    assert.equal(state.clock,log.initial.clock,name)
    assert.equal(state.mode,log.initial.mode,name)
    assert.deepEqual(state.orders,log.initial.orders,name)
  }
  async function point(x,y,escapeHeld=false){
    const r=await map.boundingBox()
    const pos={x:r.x+x*r.width,y:r.y+y*r.height}
    assert.ok(await map.evaluate((el,{x,y})=>document.elementFromPoint(x,y)===el,pos))
    if(escapeHeld){
      await p.mouse.move(pos.x,pos.y)
      await p.mouse.down()
      await p.keyboard.press('Escape')
      await p.mouse.up()
    }else await p.mouse.click(pos.x,pos.y)
    await p.mouse.move(1,1)
    await tick(150)
  }
  const capture=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:82})
  const chartHash=async()=>createHash('sha256').update(await map.evaluate(el=>el.toDataURL())).digest('hex')
  await record('initial')
  await capture('initial')
  await click(measure)
  await point(.32,.60)
  await record('first')
  await point(.58,.48)
  await record('completed')
  await capture('completed')
  assert.match(log.completed.length,/\d+(?:[.,]\d+)?\s*(?:km|m)\b/i)
  assert.match(await p.innerText('#hintText'),/measure again/)
  assert.ok(log.completed.clear)
  assert.match(log.completed.button,/done/i)
  log.completed.chartHash=await chartHash()
  await click('[data-act=in]')
  await record('zoom')
  log.zoom.chartHash=await chartHash()
  assert.notEqual(log.zoom.chartHash,log.completed.chartHash)
  assert.equal(log.zoom.length,log.completed.length)
  await point(.41,.54)
  await record('replacement')
  assert.notEqual(log.replacement.length,log.completed.length)
  await p.keyboard.press('Escape')
  await record('cancelled')
  assert.equal(log.cancelled.length,log.completed.length)
  assert.equal(log.cancelled.active,log.initial.active)
  assert.equal(log.cancelled.button,log.initial.button)
  await click(measure)
  await point(.38,.57,true)
  await record('released')
  assert.equal(log.released.length,log.completed.length)
  assert.equal(log.released.button,log.initial.button)
  await click(clear)
  await record('cleared')
  assert.equal(log.cleared.length,log.initial.length)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
