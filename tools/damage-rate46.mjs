// BUILD=dist/Abyss.html OUT=results/damage-rate46 node tools/damage-rate46.mjs
// Exercise manual compression through the visible controls, without simulation hooks.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/damage-rate46')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>{
    document.querySelector('[data-act=ocean]').click() // Open ocean, encounter 1987
  })
  await p.waitForSelector("#sea:visible")
  await p.evaluate(()=>{
    document.querySelector('[data-act=chart]').click()
    document.querySelector('[data-rate="32"]').click()
  })
  const state=()=>p.evaluate(()=>({
    time:document.querySelector('#clock').textContent.slice(0,5),
    paused:!!document.querySelector('[data-act=pause].active'),
    rate:document.querySelector('[data-rate].active').dataset.rate,
    chart:!!document.querySelector('[data-act=chart].active'),
    decision:document.querySelector('#crewTask').innerText,
    available:!!document.querySelector('[data-act=patch]:enabled')?.getClientRects().length
  }))
  // Each animation frame consumes at most 1000 ms. The first hit falls
  // inside the twelfth batch, which must discard its unused time.
  for(let i=0;i<11;i++)await p.clock.fastForward(1000)
  const before=await state()
  console.log('Before hit',before)
  assert.ok(before.chart&&!before.paused&&!before.available)
  assert.equal(before.rate,'32')
  assert.match(before.time,/^05:5[12]$/)
  await p.clock.fastForward(1000)
  const hit=await state()
  console.log('First hit',hit)
  await p.screenshot({path:resolve(out,'breach.png')})
  assert.deepEqual(hit,{time:'06:15',paused:true,rate:'1',chart:true,decision:'Sable · Helm · Decide in 18s · Timer paused',available:true})
  await p.clock.fastForward(1000)
  assert.deepEqual(await state(),hit,'Decision time must stay frozen until Space')
  await p.keyboard.press('Space')
  await p.clock.runFor(1050)
  const resumed=await state()
  console.log('After Space',resumed)
  await p.screenshot({path:resolve(out,'resumed.png')})
  assert.deepEqual(resumed,{...hit,time:'06:16',paused:false,decision:'Sable · Helm · Decide in 17s'})
  assert.deepEqual(errors,[])
}finally{await browser.close()}
