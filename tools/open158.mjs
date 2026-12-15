// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/open158'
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
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:true})))
  await p.reload()
  await act('planner')
  const seed=1987
  await p.fill('#encounterNumber',String(seed))
  await click('[data-helm=auto]')
  await shot('plan')
  await act('launchPlan')
  await act('chart')
  const paused=()=>p.isVisible('[data-act=pause].active')
  if(!await paused())await p.keyboard.press('Space')
  const flow=()=>p.innerText('#helmCurrent')
  const brief=()=>click('.stations [data-act=brief]')
  log.start=await flow()
  await shot('chart')
  await brief()
  await shot('layers')
  log.comparison=await p.innerText('#seaBrief')
  assert.match(log.comparison,/Keel clearance/)
  assert.match(log.comparison,/Hull limit/)
  await act('deepLayer')
  assert.ok(await paused())
  async function run(){
    await click('[data-rate="32"]')
    if(await paused())await p.keyboard.press('Space')
    for(let i=0;i<6&&!await paused()&&!await p.isVisible('#panel');i++)await tick(1000)
  }
  await run()
  if(!await paused())await p.keyboard.press('Space')
  log.time=await p.innerText('#clock')
  log.flow=await flow()
  assert.notEqual(log.flow,log.start)
  await shot('deep')
  await act('menu')
  await act('saveBattle')
  const save=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const raw=await save()
  log.packet=JSON.parse(raw)
  assert.equal(log.packet[0],20)
  assert.deepEqual(log.packet[3].at(-1).slice(1),['depth',150])
  await p.reload()
  await act('continueBattle')
  assert.ok(await paused())
  assert.equal(await p.innerText('#clock'),log.time)
  assert.equal(await flow(),log.flow)
  assert.equal(await save(),raw)
  await shot('restored')
  await p.locator('#depth').press('End')
  await tick(125)
  await click('[data-rate="32"]')
  if(await paused())await p.keyboard.press('Space')
  for(let n=0;n<4&&!await paused();n++) {
    await tick(1000)
    if(/Stress [1-9]/.test(await p.innerText('#helmColumn')))break
  }
  if(!await paused())await p.keyboard.press('Space')
  log.stress=await p.innerText('#helmColumn')
  log.eta=await p.innerText('#eta')
  assert.equal(log.eta,'Hull stress')
  await shot('pressure')
  assert.match(log.stress,/Stress [1-9]/)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
