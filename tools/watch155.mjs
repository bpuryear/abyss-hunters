// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const book=process.env.BOOK==='1',when=book?'03:30':'05:30'
const command=book?'bookWatch':'arrivalWatch'
const out=process.env.OUT||(book?'/tmp/book156':'/tmp/watch155')
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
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
  const seed=Number(process.env.SEED??8)
  await p.fill('#encounterNumber',String(seed))
  await click('[data-helm=auto]')
  await click('[data-watch="2"]')
  await act('launchPlan')
  await act('chart')
  const brief=()=>click('.stations [data-act=brief]')
  await click('[data-rate="32"]')
  const paused=()=>p.isVisible('[data-act=pause].active')
  if(await paused())await p.keyboard.press('Space')
  for(let i=0;i<15&&!await paused();i++)await tick(1000)
  if((await p.innerText('#clock')).startsWith('03:30')&&!book){
    await brief()
    await act('keepOrders')
    await click('[data-rate="32"]')
    if(await paused())await p.keyboard.press('Space')
    for(let i=0;i<15&&!await paused();i++)await tick(1000)
  }
  const time=await p.innerText('#clock')
  log.steps.push({time,hint:await p.innerText('#hintText')})
  await brief()
  await shot('offer')
  assert.ok(time.startsWith(when))
  assert.match(await panel(),/Accept watch/)
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'keepOrders')
  await act('keepOrders')
  assert.ok(await paused())
  await brief()
  await act(command)
  assert.ok(await paused())
  await brief()
  assert.ok((await panel()).includes('Arrival watch accepted at '+when))
  await click('#panel [data-act=close]')
  await act('menu')
  await act('saveBattle')
  const raw=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  log.packet=JSON.parse(raw)
  assert.equal(log.packet[0],19)
  assert.deepEqual(log.packet[3].at(-1),[book?210:330,command,null])
  await p.reload()
  await act('continueBattle')
  assert.ok(await paused())
  assert.equal(await p.innerText('#clock'),time)
  await brief()
  await shot('restored')
  assert.ok((await panel()).includes('Arrival watch accepted at '+when+'. 0 s of support left'))
  if(book)assert.match(await panel(),/Pilot reserved at North passage · North 12 s · Outer 210 s/)
  await click('#panel [data-act=close]')
  if(await p.isVisible('[data-act=chart]:not(.active)'))await act('chart')
  for(let i=0;i<45&&!await p.isVisible('#panel');i++){
    if(await paused()||!i){
      await click('[data-rate="32"]')
      if(await paused())await p.keyboard.press('Space')
    }
    await tick(1000)
  }
  await shot('end')
  log.end=await panel()
  assert.match(log.end,/arrival recorded/i)
  if(book)assert.match(log.end,/North 12 s · Outer 210 s/)
  assert.doesNotMatch(log.end,/Orders at 01:00/)
  await p.locator('#reviewLog button').filter({hasText:'Arrival watch accepted'}).click()
  await tick(125)
  assert.equal(await p.innerText('#retryMoment'),'Retry before orders')
  await click('#retryMoment')
  assert.ok(await paused())
  assert.equal(await p.innerText('#clock'),time)
  await brief()
  assert.match(await panel(),/30 s crew/)
  assert.match(await panel(),/Accept watch/)
  log.steps.push('retry before orders')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
