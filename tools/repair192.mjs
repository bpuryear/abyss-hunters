// Compare with BUILD=../Abyss-0.191.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

import {stormDrill,encodeBattle} from '../single-check.js'

const {state,inputs}=stormDrill()
const raw=encodeBattle(state,inputs)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core192/before':'docs/evidence/core192/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const baseline=process.env.BUILD?.endsWith('Abyss-0.191.0.html')??false
const log={viewport,raw,baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(save=>localStorage.setItem('abyss.single.1',save),raw)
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
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:82})
  const paused=()=>p.isVisible('[data-act=pause].active')
  const snapshot=async name=>log[name]={
    clock:await p.innerText('#clock'),paused:await paused(),
    hull:await p.innerText('#hull'),repair:await p.innerText('[data-act=repair]'),
    speed:await p.innerText('#speedVal'),order:await p.inputValue('#speed'),
    locked:await p.isDisabled('#speed'),spoken:await p.getAttribute('#speed','aria-valuetext')
  }
  await click('[data-act=continueBattle]')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await snapshot('initial')
  assert.ok(log.initial.paused)
  assert.match(log.initial.clock,/^04:00 /)
  await p.keyboard.press('d')
  await tick(200)
  assert.ok(await p.isVisible('#damageSheet'))
  log.dialog={
    choices:await p.locator('#damageSheet [data-detail]:visible').allTextContents(),
    combined:await p.isVisible('#damageSheet [data-detail=resume]')
  }
  await shot('damage')
  assert.equal(log.dialog.combined,baseline)
  if(!baseline)assert.doesNotMatch(log.dialog.choices.join(' '),/repair.*\+.*kn/i)
  await click('#damageSheet [data-detail=hull]')
  assert.ok(!await p.isVisible('#panel[open]'))
  await snapshot('working')
  assert.ok(log.working.paused&&log.working.locked)
  assert.equal(log.working.order,'0')
  assert.doesNotMatch(log.working.spoken,/queued/i)
  async function run(rate,ticks){
    await click('[data-rate="'+rate+'"]')
    await p.keyboard.press('Space')
    for(let i=0;i<ticks;i++){
      await tick(1000)
      if(await paused())break
    }
    if(!await paused())await p.keyboard.press('Space')
    await tick(150)
  }
  await run(32,2)
  await snapshot('finished')
  assert.ok(log.finished.paused&&!log.finished.locked)
  assert.match(log.finished.clock,/^05:0[04] /)
  assert.equal(log.finished.order,'0')
  assert.match(log.finished.speed,/^0\s*kn$/i)
  await run(4,1)
  await snapshot('stopped')
  assert.notEqual(log.stopped.clock,log.finished.clock)
  assert.equal(log.stopped.order,'0')
  assert.equal(log.stopped.speed,log.finished.speed)
  await shot('stopped')
  await click('#speedControls button:last-child')
  await snapshot('ordered')
  assert.equal(log.ordered.order,'1')
  assert.equal(log.ordered.speed,log.stopped.speed)
  assert.equal(log.ordered.clock,log.stopped.clock)
  await run(4,1)
  await snapshot('moving')
  assert.equal(log.moving.order,'1')
  assert.match(log.moving.speed,/^1\s*kn$/i)
  await shot('moving')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
