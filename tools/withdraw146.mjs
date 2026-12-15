// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {encodeBattle} from '../single-check.js'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.145.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/withdraw146'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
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
  const panel=()=>p.innerText('#panel')
  const initial=startEncounter(8,false,0,true,'kelda145','auto')
  while(initial.time<480)step(initial)
  log.save=encodeBattle(initial,[[0,'kelda145',0,'auto']])
  await p.evaluate(raw=>{
    localStorage.setItem('abyss.single.1',raw)
    localStorage.setItem('options',JSON.stringify({assist:false}))
  },log.save)
  await p.reload()
  await act('continueBattle')
  const brief=()=>click('.stations [data-act=brief]')
  await brief()
  await shot('brief')
  const finish=async()=>{
    await click('[data-rate="32"]')
    await p.keyboard.press('Space')
    for(let i=0;i<25&&!await p.isVisible('#reviewTime');i++)await tick(1000)
    assert.ok(await p.isVisible('#reviewTime'))
    log.steps.push(await p.innerText('#reason'))
  }
  if(!baseline){
    await act('askWithdraw')
    await shot('confirm')
    assert.equal(await p.evaluate(()=>document.activeElement.innerText),'Keep assignment')
    await click('#panel [data-act=close]')
    if(await p.isVisible('#panel.battleBrief'))await click('#panel [data-act=close]')
    await act('menu')
    await act('askWithdraw')
    await act('confirmWithdraw')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    await shot('active')
    await finish()
    await shot('returned')
    assert.match(await panel(),/Sable returned via North passage at 10:56/)
    assert.match(await panel(),/Abandoned · 08:00/)
    const row=p.locator('#reviewLog button').filter({hasText:'Kelda assignment abandoned'})
    await row.scrollIntoViewIfNeeded()
    await row.click({force:true})
    assert.equal(await p.innerText('#retryMoment'),'Retry before orders')
    await click('#retryMoment')
    await brief()
    assert.match(await panel(),/Withdraw from Kelda/)
  }
  await click('#panel [data-act=close]')
  await finish()
  await shot('lost')
  assert.match(await panel(),/Sable lost/i)
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),log.save)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
import {step} from '../sim.js'
import {startEncounter} from '../planner.js'
