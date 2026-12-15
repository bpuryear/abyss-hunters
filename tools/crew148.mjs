// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.147.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/crew148'+(baseline?'-old':''))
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
  for(const id of [6,1278452648]){
    const watch=id===6?0:2
    const s=startEncounter(id,false,watch,true,'kelda147','auto')
    while(!s.result&&s.battle.cargo.state!=='Diverted')step(s)
    const raw=encodeBattle(s,[[0,'kelda147',watch*2,'auto']])
    await p.evaluate(raw=>{
      localStorage.setItem('abyss.single.1',raw)
      localStorage.setItem('options',JSON.stringify({assist:false}))
    },raw)
    await p.reload()
    await act('continueBattle')
    const open=()=>p.keyboard.press('w')
    await open()
    await shot('choice'+id)
    const start=(await p.innerText('#clock')).slice(0,5)
    if(baseline)continue
    const text=await panel()
    assert.match(text,id===6?/File diversion · 30 s crew left/:/File diversion · 0 s crew left/)
    assert.match(text,id===6?/5% water/:/14% water/)
    if(id===6)continue
    const finish=async()=>{
      await click('[data-rate="32"]')
      await p.keyboard.press('Space')
      for(let i=0;i<24&&!await p.isVisible('#reviewTime');i++)await tick(1000)
      assert.ok(await p.isVisible('#reviewTime'))
      log.steps.push(await p.innerText('#reason'))
    }
    await act('fileDiversion')
    await finish()
    await shot('lost')
    assert.match(await panel(),/Sable lost/i)
    const row=p.locator('#reviewLog button').filter({hasText:'Diversion filed'})
    await row.scrollIntoViewIfNeeded()
    await row.click({force:true})
    await click('#retryMoment')
    await open()
    await act('briefStores')
    assert.match(await panel(),/One second of work rules out filing/)
    await act('briefPauseCrew')
    assert.match(await panel(),/File diversion · 0 s crew left/)
    await act('briefStores')
    await shot('assigned')
    assert.match(await panel(),/Stores assigned/)
    assert.equal(await p.locator('[data-act=fileDiversion]').count(),0)
    assert.equal((await p.innerText('#clock')).slice(0,5),start)
    await act('askWithdraw')
    await act('confirmWithdraw')
    await finish()
    await shot('safe')
    assert.match(await panel(),/Sable returned via North passage at 12:42/)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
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
