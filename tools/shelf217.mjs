// Run BUILD=../Abyss-0.216.0.html node tools/shelf217.mjs before testing dist.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.216.0.html')??false
const out=process.env.OUT||'results/shelf217/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)}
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
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false,quality:'balanced'})))
  await p.reload()
  await act('ocean')
  await tick(250)
  const paused=()=>p.isVisible('[data-act=pause].active')
  const pause=async()=>{if(!await paused())await p.keyboard.press('Space')}
  await pause()
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  const depth=p.locator('#depth')
  await depth.press('Home')
  for(let i=0;i<5;i++)await depth.press('PageUp')
  for(let i=0;i<5;i++)await depth.press('ArrowDown')
  await depth.blur()
  await tick(120)
  log.target=await depth.inputValue()
  assert.equal(log.target,'105')
  const readings=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    depth:document.querySelector('#depthVal').innerText,
    clearance:document.querySelector('#helmColumn').innerText,
    orders:['heading','speed','depth'].map(k=>document.getElementById(k).value)
  }))
  log.mission=await p.innerText('#mission')
  log.opening=await readings()
  assert.match(log.opening.clock,/^00:00/)
  await click('[data-rate="8"]')
  await p.keyboard.press('Space')
  for(let i=0;i<9;i++)await tick(1000)
  await pause()
  await click('[data-rate="1"]')
  log.near=await readings()
  console.log(log.near)
  assert.match(log.near.clock,/^01:12/)
  assert.match(log.near.depth,/^105 m/)
  assert.match(log.near.clearance,/Under keel [1-9] m/)
  assert.deepEqual(log.near.orders,log.opening.orders)
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const shot=async name=>{
    await tick(1400)
    await tick(500)
    assert.ok(await paused())
    assert.deepEqual(await readings(),log.near)
    const angle=await p.innerText('#viewRibbon b')
    const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
    assert.deepEqual(buffer,[viewport.width,viewport.height])
    const file=name+'.jpg'
    const jpg=await p.screenshot({path:out+'/'+file,quality:83})
    log.steps.push({name,angle,buffer,file,sha256:createHash('sha256').update(jpg).digest('hex')})
    console.log(name,angle)
  }
  await shot('approach')
  async function drag(dx,dy){
    const x=viewport.width/2,y=viewport.height/2
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+dx,y+dy,{steps:3})
    await p.mouse.up()
  }
  await drag(102,-35)
  await p.mouse.wheel(0,-105)
  await shot('low')
  await drag(-130,93)
  await shot('oblique')
  // Optional 1× pass for checking texture movement against the still poses.
  if(process.env.MOTION==='1'){
    log.motion=[]
    await p.keyboard.press('Space')
    for(let i=0;i<10;i++){
      await tick(100)
      assert.ok(!await paused())
      const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
      assert.deepEqual(buffer,[viewport.width,viewport.height])
      const file='motion-'+i+'.jpg'
      const jpg=await p.screenshot({path:out+'/'+file,quality:95})
      log.motion.push({file,sha256:createHash('sha256').update(jpg).digest('hex')})
    }
    assert.equal(new Set(log.motion.map(frame=>frame.sha256)).size,10)
    await pause()
    log.end=await readings()
    assert.match(log.end.clock,/^01:13/)
    assert.deepEqual(log.end.orders,log.near.orders)
  }
  await p.keyboard.press('v')
  await tick(200)
  assert.ok(await p.isVisible('#map'))
  assert.deepEqual(await readings(),log.end||log.near)
  if(!baseline){
    const prior=JSON.parse(await readFile(process.env.BEFORE||'docs/evidence/core217/before/report.json','utf8'))
    for(const key of ['viewport','target','mission','opening','near'])assert.deepEqual(log[key],prior[key])
    const orbit=run=>run.steps.map(({name,angle,buffer})=>({name,angle,buffer}))
    assert.deepEqual(orbit(log),orbit(prior))
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await b.close()
}
