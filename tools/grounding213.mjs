// Run BUILD=../Abyss-0.212.0.html node tools/grounding213.mjs before testing dist.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.212.0.html')??false
const out=process.env.OUT||'docs/evidence/core213/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text());log.errors.push(m.text())}});await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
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
    await p.screenshot({path:out+'/'+name+'.jpg',quality:82,style:'#photoTools{visibility:hidden!important}'})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('ocean')
  await tick(250)
  const paused=()=>p.isVisible('[data-act=pause].active')
  const pause=async()=>{if(!await paused())await p.keyboard.press('Space')}
  await pause()
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  await click('#toggleAhead')
  const depth=p.locator('#depth')
  await depth.press('End')
  await depth.blur()
  await tick(125)
  assert.equal(await depth.inputValue(),'220')
  assert.ok(await p.isVisible('#aheadGraph svg'))
  assert.ok(await p.isVisible('#helmColumn'))
  const read=()=>p.evaluate(()=>{
    const text=sel=>document.querySelector(sel).innerText
    const clock=text('#clock').slice(0,5)
    const [minute,second]=clock.split(':').map(Number)
    const warning=document.querySelector('#clearance')
    return {warning:warning.hidden?'':warning.innerText,hint:text('#hintText'),clock,t:60*minute+second,depth:text('#depthVal'),helm:text('#helmColumn'),
      alert:text('#aheadAlert'),cursor:text('#depthAhead div:last-child strong'),
      profile:[...document.querySelectorAll('#depthAhead output')].map(el=>el.innerText)}
  })
  log.ordered=await read()
  assert.equal(log.ordered.t,0)
  const match=log.ordered.alert.match(/^Grounding · \+(\d+):(\d+)$/)
  assert.ok(match,log.ordered.alert)
  const due=log.predicted=60*Number(match[1])+Number(match[2])
  assert.ok(due>1&&due<=360)
  assert.equal(log.ordered.profile[2],'0 m')
  await click('[data-rate="8"]')
  const advance=async n=>{
    if(await paused())await p.keyboard.press('Space')
    for(let i=0;i<n;i++)await tick(1000)
    await pause()
  }
  await advance(Math.floor((due-1)/8))
  await click('[data-rate="1"]')
  let left=due-1-(await read()).t
  if(left>0)await advance(left)
  await advance(1)
  log.contact=await read()
  assert.equal(log.contact.t,due)
  assert.match(log.contact.helm,/Grounded/)
  await advance(4)
  await depth.press('Home')
  await depth.blur()
  assert.equal(await depth.inputValue(),'0')
  await click('[data-rate="8"]')
  await advance(6)
  await click('[data-rate="1"]')
  log.clear=await read()
  assert.equal(log.clear.t,due+52)
  assert.doesNotMatch(log.clear.helm,/Grounded/)
  assert.match(log.clear.helm,/Under keel/)
  await click('#toggleAhead')
  async function photo(angles){
    await p.keyboard.press('v')
    await p.waitForSelector('#sea:visible')
    await tick(500)
    await tick(300)
    await p.keyboard.press('p')
    await tick(300)
    assert.ok(await p.isVisible('#photoTools'))
    assert.match(await p.innerText('#subject'),/sable/i)
    for(const [name,angle,lift] of angles){
      await p.selectOption('#orbit',angle)
      await tick(250)
      if(lift){
        const x=viewport.width/2,y=viewport.height/2
        await p.mouse.move(x,y)
        await p.mouse.down()
        await p.mouse.move(x,y-lift,{steps:3})
        await p.mouse.up()
      }
      for(let i=0;i<6;i++)await tick(250)
      await shot(name)
    }
    await p.keyboard.press('Escape')
    await tick(200)
    assert.ok(await paused())
    await p.keyboard.press('v')
    await tick(150)
    assert.ok(await p.isVisible('#map'))
    assert.equal((await read()).t,log.clear.t)
  }
  await photo([['broadside','beam',0],['oblique','quarter',88]])
  await act('menu')
  await act('saveBattle')
  await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:10000})
  log.saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  assert.equal(JSON.parse(log.saved)[2],log.clear.t)
  if(!baseline){
    const prior=JSON.parse(await readFile(process.env.BEFORE||'docs/evidence/core213/before/report.json','utf8'))
    assert.equal(log.saved,prior.saved)
    assert.deepEqual(log.contact,prior.contact)
    assert.deepEqual(log.clear,prior.clear)
  }
  await p.reload()
  await act('continueBattle')
  await p.waitForSelector('#map:visible')
  assert.ok(await paused())
  log.restored=await read()
  for(const field of ['t','depth','helm'])assert.equal(log.restored[field],log.clear[field])
  await photo([['restored','beam',0]])
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await b.close()
}
