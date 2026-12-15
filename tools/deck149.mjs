// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.148.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/crew149'+(baseline?'-old':''))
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
  const s=startEncounter(218109765,false,2,true,'kelda147','auto')
  while(s.time<402)step(s)
  assert.ok(order(s,'fileDiversion'))
  const raw=encodeBattle(s,[[0,'kelda147',4,'auto'],[402,'fileDiversion',null]])
  log.raw=raw
  await p.evaluate(raw=>{
    localStorage.setItem('abyss.single.1',raw)
    localStorage.setItem('options',JSON.stringify({assist:false}))
  },raw)
  const restore=async()=>{
    await p.reload()
    await act('continueBattle')
    await p.keyboard.press('d')
    await p.waitForSelector('#damageSheet .cutawayScene canvas, #damageSheet [data-deck=main]:enabled')
    await p.waitForTimeout(250)
  }
  const close=()=>click('#panel [data-act=close]')
  const select=key=>click('[data-next-breach='+key+']')
  const advance=async()=>{
    await click('[data-rate="32"]')
    await p.keyboard.press('Space')
    for(let i=0;i<36&&!await p.isVisible('#reviewTime');i++)await tick(1000)
    assert.ok(await p.isVisible('#reviewTime'))
    log.steps.push(await p.innerText('#reason'))
  }
  if(!baseline){
    const late=structuredClone(s)
    while(late.time<480)step(late)
    const incident=encodeBattle(late,[[0,'kelda147',4,'auto'],[402,'fileDiversion',null]])
    await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),incident)
    await restore()
    await select('patch')
    await shot('late')
    assert.match(await panel(),/Future only/)
    assert.ok(await p.isVisible('[data-detail=patch]'))
    await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  }
  await restore()
  await shot('before')
  if(!baseline){
    await select('pump')
    assert.match(await panel(),/4 kn max until pumps stop/)
    await select('hold')
    await select('patch')
    await shot('queued')
    assert.match(await panel(),/Patch queued once · 1 kit/)
    await close()
    await click('[data-rate="32"]')
    await p.keyboard.press('Space')
    for(let i=0;i<3;i++)await tick(1000)
    await p.keyboard.press('Space')
    await p.keyboard.press('d')
    await p.waitForTimeout(350)
    await shot('working')
    assert.match(await panel(),/Patching now/)
    assert.equal(await p.getAttribute('[data-next-breach=hold]','aria-pressed'),'true')
    assert.ok(await p.isDisabled('[data-next-breach=patch]'))
    await close()
    await advance()
    await shot('returned')
    assert.match(await panel(),/Passage cleared/i)
    await restore()
  }
  await close()
  await advance()
  await shot('lost')
  assert.match(await panel(),/Sable lost/i)
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
import {encodeBattle} from '../single-check.js'
import {step,order} from '../sim.js'
import {startEncounter} from '../planner.js'
