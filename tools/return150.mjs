// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.149.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/return150'+(baseline?'-old':''))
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
  const load=async(s,inputs)=>{
    const raw=encodeBattle(s,inputs)
    await p.evaluate(raw=>{
      localStorage.setItem('abyss.single.1',raw)
      localStorage.setItem('options',JSON.stringify({assist:false}))
    },raw)
    await p.reload()
    await act('continueBattle')
  }
  const late=startEncounter(3,true,2,true,'kelda147','auto')
  assignWatch(late,'patch')
  while(late.time<1150&&!late.result){step(late);respond(late)}
  await load(late,[[0,'kelda147',5,'auto'],[0,'watch','patch']])
  if(!baseline)assert.match(await p.innerText('#objective'),/Outer hold · 40 s short/)
  await act('menu')
  await act('askWithdraw')
  await shot('outer')
  if(!baseline){
    assert.match(await panel(),/40 s short/)
    await p.keyboard.press('Escape')
    await tick(500)
    assert.match(await panel(),/Single battle paused/)
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'askWithdraw')
    await act('askWithdraw')
    await act('confirmWithdraw')
    assert.match(await p.innerText('#objective'),/40 s short/)
  }
  const s=startEncounter(1278452648,true,2,true,'kelda147','auto')
  while(!s.result&&s.battle.cargo.state!=='Diverted')step(s)
  await load(s,[[0,'kelda147',5,'auto']])
  await p.keyboard.press('w')
  const start=await p.innerText('#clock')
  await shot('decision')
  await act('askWithdraw')
  await click('#panel [data-act=close]')
  await tick(1500)
  await shot('cancel')
  assert.equal(await p.isVisible('#panel.battleBrief'),!baseline)
  if(!baseline){
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'askWithdraw')
    await act('briefStores')
    await act('askWithdraw')
    await shot('crew')
    assert.match(await panel(),/Crew work continues/)
    await p.keyboard.press('Escape')
    await tick(1500)
    await act('briefPauseCrew')
    assert.equal(await p.innerText('#clock'),start)
    await act('fileDiversion')
    assert.equal(await p.innerText('#dispatch > :first-child'),'Return')
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
import {encodeBattle} from '../single-check.js'
import {step} from '../sim.js'
import {startEncounter} from '../planner.js'
import {assignWatch,respond} from '../combat-watch.js'
