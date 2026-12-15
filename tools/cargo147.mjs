// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.146.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/cargo147'+(baseline?'-old':''))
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
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:true})))
  await p.reload()
  await act('planner')
  await click('[data-brief=kelda]')
  await p.fill('#encounterNumber','6')
  await click('[data-helm=auto]')
  await shot('opening')
  await act('launchPlan')
  await act('chart')
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function advance(){
    await click('[data-rate="32"]')
    if(await paused())await p.keyboard.press('Space')
    for(let i=0;i<45;i++){
      await tick(1000)
      if(await p.isVisible('#reviewTime')||await paused())break
    }
    const time=(await p.innerText('#clock')).slice(0,5)
    const hint=await p.innerText('#hintText')
    console.log(time,hint)
    log.steps.push({time,hint})
    return time
  }
  if(!baseline){
    assert.equal(await advance(),'04:16')
    await shot('waiting')
  }
  assert.equal(await advance(),'06:30')
  if(!baseline)assert.equal(await advance(),'06:35')
  await shot('decision')
  if(baseline)await click('.stations [data-act=brief]')
  else await p.keyboard.press('w')
  await shot('brief')
  if(!baseline){
    assert.match(await panel(),/File diversion/)
    for(const summary of await p.locator('.briefBody summary').all()){
      await summary.focus()
      await p.keyboard.press('Enter')
      const box=await summary.boundingBox()
      const footer=await p.locator('#panel [data-act=close]').boundingBox()
      assert.ok(box.y+box.height<=footer.y)
      await p.keyboard.press('Enter')
    }
    await p.locator('[data-act=fileDiversion]').focus()
    await act('fileDiversion')
    assert.ok(await paused())
    await shot('filed')
    assert.equal(await advance(),'12:19')
    await shot('win')
    assert.match(await panel(),/Patrol complete/i)
    assert.match(await panel(),/Diverted · 06:35/)
    const row=p.locator('#reviewLog button').filter({hasText:'Diversion filed'})
    await row.scrollIntoViewIfNeeded()
    await row.click({force:true})
    await click('#retryMoment')
    await p.keyboard.press('w')
    assert.match(await panel(),/File diversion/)
    for(const summary of await p.locator('.briefBody summary').all()){
      await summary.focus()
      await p.keyboard.press('Enter')
      const box=await summary.boundingBox()
      const footer=await p.locator('#panel [data-act=close]').boundingBox()
      assert.ok(box.y+box.height<=footer.y)
      await p.keyboard.press('Enter')
    }
    await p.locator('[data-act=fileDiversion]').focus()
    await act('askWithdraw')
    await act('confirmWithdraw')
    assert.equal(await advance(),'12:19')
    await shot('returned')
    assert.match(await panel(),/Sable returned/i)
    assert.match(await panel(),/Abandoned · 06:35/)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
