// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT, SCALE or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.147.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/crew148'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,viewport,scale:Number(process.env.SCALE||100),sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const press=async key=>{await p.keyboard.press(key);await tick(125)}
  async function click(selector){
    const el=p.locator(selector+':visible')
    await el.evaluate(node=>node.scrollIntoView({block:'nearest'}))
    await tick(125)
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    assert.ok(await el.evaluate(node=>{
      const r=node.getBoundingClientRect()
      return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selector)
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
    await p.evaluate(({raw,scale})=>{
      localStorage.setItem('abyss.single.1',raw)
      localStorage.setItem('options',JSON.stringify({assist:false,scale}))
    },{raw,scale:log.scale})
    await p.reload()
    await act('continueBattle')
    if(!baseline){
      assert.ok(await p.isVisible('#game.patrolShell'))
      assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*log.scale/100)
    }
    await press('w')
    await shot('choice'+id)
    const start=(await p.innerText('#clock')).slice(0,5)
    if(baseline)continue
    const text=await panel()
    assert.match(text,id===6?/File diversion · 30 s crew left/:/File diversion · 0 s crew left/)
    assert.match(text,id===6?/5% water/:/14% water/)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
    if(id===6)continue
    const finish=async()=>{
      if(await p.isVisible('#patrolDesk'))await press('Escape')
      assert.ok(await p.isVisible('[data-act=pause].active'))
      for(let i=0;i<5;i++)await press('t')
      await press('Space')
      for(let i=0;i<24&&!await p.isVisible('#panel[open] #reason');i++)await tick(1000)
      assert.ok(await p.isVisible('#singleReview:not([open]) > summary'))
      assert.ok(!await p.isVisible('#reviewTime'))
      assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
      log.steps.push(await p.innerText('#reason'))
    }
    await act('fileDiversion')
    await finish()
    await shot('lost')
    assert.match(await panel(),/Sable lost/i)
    await click('#singleReview > summary')
    assert.ok(await p.isVisible('#reviewTime'))
    const row=p.locator('#reviewLog button').filter({hasText:'Diversion filed'})
    await row.press('Enter')
    await tick(125)
    assert.equal(await p.innerText('#retryMoment'),'Retry before orders')
    assert.equal(await p.getAttribute('#reviewTime','aria-valuetext'),start)
    await shot('selected')
    await click('#retryMoment')
    assert.ok(await p.isVisible('#game.patrolShell [data-act=pause].active'))
    assert.equal((await p.innerText('#clock')).slice(0,5),start)
    await click('#patrolTaskNow')
    await click('#patrolDesk[data-page=Orders] [data-act=brief]')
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
    assert.match(await panel(),/Sable returned via East exit at 12:42/)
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
