// BASELINE=1 compares the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT, CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const divert=process.env.DIVERT==='1'
const baseline=process.env.BASELINE==='1'
const out=process.env.OUT||('/tmp/reset142'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.141.0.html':'dist/Abyss.html'))
const raw='[15,15,1009,[[0,"ocean112",1,"auto"],[0,"speed",16],[180,"speed",16]],2718136194]'
assert.equal(decodeBattle(raw).state.battle.plan.seconds,5)
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={divert,baseline,viewport,raw,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),steps:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  async function shot(name,time){
    const data=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      lane:document.querySelector('#alternateLane').innerText,
      panel:document.querySelector('#panel[open]')?.innerText,
      overflow:[...document.querySelectorAll('#alternateLane,#alternateLane > *,#panel[open]')].filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1).map(el=>el.id||el.tagName)
    }))
    log.steps.push({name,...data})
    await p.screenshot({path:out+'/'+name+'.jpg',quality:85})
    console.log(name,data.clock,data.lane,data.overflow)
    assert.equal(data.clock.slice(0,5),time)
    return data
  }
  await click('[data-act=continueBattle]')
  assert.ok(await paused())
  await shot('before','16:49')
  await key('Space')
  await tick(1000)
  if(!await paused())await key('Space')
  const reset=await shot('reset','16:50')
  await key('q')
  await tick(125)
  await shot('routes','16:50')
  const routes=await p.innerText('#passageReview')
  if(!baseline){
    assert.match(reset.lane,/5\s+s lost/i)
    assert.match(routes,/5\s+s lost/i)
  }
  if(divert)await click('#passageReview [data-act=confirmPassage]')
  else await key('Escape')
  await tick(125)
  assert.ok(await paused())
  await click('[data-rate="32"]')
  await key('Space')
  for(const ms of [1000,1000,375])await tick(ms)
  if(!await paused())await key('Space')
  const resumed=await shot(divert?'north':'resumed','18:06')
  assert.doesNotMatch(resumed.lane,/s lost/i)
  if(!divert)assert.match(resumed.lane,/1\/210/)
  await key('Space')
  for(let i=0;i<12&&!await p.isVisible('#reviewTime');i++)await tick(1000)
  assert.ok(await p.isVisible('#reviewTime'))
  const end=await shot('end',divert?'22:00':'21:35')
  if(divert)assert.match(end.panel,baseline?/Withdrawal window closed|North passage/i:/Withdrawal window closed|East exit/i)
  else assert.match(end.panel,baseline?/Passage cleared/i:/Patrol complete/i)
  assert.ok(log.steps.every(step=>!step.overflow.length))
  assert.deepEqual(log.errors,[])
  log.passed=true
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
