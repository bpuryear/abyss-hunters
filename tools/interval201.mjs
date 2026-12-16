// Replay the opening frame of the archived core85 patrol at normal speed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {startEncounter} from '../planner.js'
import {order} from '../sim.js'

const fixture='docs/evidence/core85/checkpoint85.txt'
const archived=decodeBattle(await readFile(fixture,'utf8'))
const inputs=archived.inputs.filter(row=>row[0]===0)
const state=startEncounter(archived.state.battle.c.seed,false,0,true,inputs[0][1])
const baseline=process.env.BUILD?.endsWith("Abyss-0.200.0.html")??false
if(!baseline)state.battle.wake.automatic=true
for(const [,key,value] of inputs.slice(1))order(state,key,value)
const raw=encodeBattle(state,inputs)
assert.ok(decodeBattle(raw).state.battle.wake.run)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core201/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1280,height:720}
const log={fixture,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),baseline,version:JSON.parse(raw)[0],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  const tick=ms=>p.clock.fastForward(ms)
  const click=async selector=>{
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(150)
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const restore=async()=>{
    await p.reload()
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await click('[data-act=continueBattle]')
    assert.ok(await paused())
  }
  const capture=async name=>{
    const text=await p.innerText('#wakeRun')
    log[name]={text,clock:await p.innerText('#clock'),beat:await p.isVisible('[data-act=beat]')}
    await p.screenshot({path:out+'/'+name+'.jpg',quality:60})
    assert.equal(log[name].beat,baseline)
    if(!baseline)assert.doesNotMatch(text,/pulse|missed|beat|bonus/i)
  }
  await restore()
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await tick(300)
  await p.keyboard.press('Space')
  for(let i=0;i<3;i++)await tick(1000)
  await capture('live')
  if(baseline)assert.match(log.live.text,/Missed/)
  await p.keyboard.press('Space')
  await tick(200)
  await capture('exterior')
  assert.match(log.exterior.clock,/^00:03/)
  await p.keyboard.press('v')
  await tick(200)
  await capture('chart')
  await click('[data-act=menu]')
  await click('[data-act=saveBattle]')
  if(await p.isVisible('[data-act=replaceBattle]'))await click('[data-act=replaceBattle]')
  const saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  assert.equal(decodeBattle(saved).state.time,3)
  await restore()
  await capture('restored')
  assert.deepEqual(log.restored,log.chart)
  await click('[data-rate="32"]')
  for(let i=0;i<4&&await p.isVisible('#wakeRun');i++){
    if(await paused())await p.keyboard.press('Space')
    await tick(1000)
  }
  assert.ok(!await p.isVisible('#wakeRun'))
  if(!await paused())await p.keyboard.press('Space')
  await p.keyboard.press('k')
  await tick(200)
  log.watch=await p.innerText('#panel')
  await p.screenshot({path:out+'/watch.jpg',quality:60})
  assert.match(log.watch,/Watch log/)
  if(!baseline){
    assert.equal(log.watch.split("Petrel · Damaged.").length,2)
    assert.equal(log.watch.split("Crew acknowledged").length,2)
  }
  if(!baseline)assert.doesNotMatch(log.watch,/bonus|beat|pulse|[0-3]\/3/i)
  // Repeat without the exterior cut or the interruption, on a muted chart.
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.reload()
  await click('[data-act=mute]')
  assert.equal(await p.getAttribute('[data-act=mute]','aria-label'),'Unmute')
  await click('[data-act=continueBattle]')
  assert.ok(await p.isVisible('#map'))
  await p.keyboard.press('Space')
  for(let i=0;i<3;i++)await tick(1000)
  await p.keyboard.press('Space')
  await tick(200)
  await capture('muted')
  assert.deepEqual(log.muted,log.chart)
  await click('[data-rate="32"]')
  for(let i=0;i<4&&await p.isVisible('#wakeRun');i++){
    if(await paused())await p.keyboard.press('Space')
    await tick(1000)
  }
  if(!await paused())await p.keyboard.press('Space')
  await p.keyboard.press('k')
  await tick(200)
  log.mutedWatch=await p.innerText('#panel')
  assert.equal(log.watch,log.mutedWatch)
  if(!baseline){
    // Check a fresh in-game departure independently of the archived comparison.
    await p.evaluate(()=>localStorage.clear())
    await p.reload()
    await click('[data-act=ocean]')
    await p.waitForSelector('#sea:visible')
    if(!await paused())await p.keyboard.press('Space')
    await tick(200)
    await p.keyboard.press('v')
    await tick(200)
    await click('[data-act=menu]')
    await click('[data-act=saveBattle]')
    const fresh=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    log.freshVersion=JSON.parse(fresh)[0]
    assert.equal(log.freshVersion,95)
    assert.equal(decodeBattle(fresh).state.battle.wake.automatic,true)
    await restore()
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
