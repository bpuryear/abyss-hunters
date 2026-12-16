// Issue 6. The 26th manual exit change evicts Puffin's revision, but not delivery.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,record} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core212/log'
await mkdir(out,{recursive:true})
const mode='ocean207-2',seed=7,changes=26
const s=startEncounter(seed,false,0,true,mode,'manual')
s.battle.wake.automatic=true
const inputs=[[0,mode,0,'manual']]
order(s,'speed',0)
record(inputs,s,'speed',0)
while(s.time<7199&&!s.result){
  if(s.time>=2400&&(s.time-2400)%120===0&&inputs.length<changes+2){
    assert.ok(order(s,'selectExit'))
    record(inputs,s,'selectExit')
  }
  step(s)
  respond(s)
}
assert.equal(s.time,7199)
assert.equal(inputs.length,changes+2)
assert.ok(!s.log.some(line=>line.includes('Puffin takes')))
const fixture=encodeBattle(s,inputs)
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),fixture,viewport,errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const readings=()=>p.evaluate(()=>({
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  const key=k=>p.keyboard.press(k)
  report.before=await readings()
  assert.ok(report.before.paused)
  assert.match(report.before.clock,/119:59/)
  await key('k')
  await p.waitForSelector('#allLog:visible')
  const rows=p.locator('#allLog [data-time]')
  const link=p.locator('#allLog details.earlierChange')
  const delivery=rows.filter({hasText:'Cargo delivered'})
  const clock=()=>p.inputValue('#logClock')
  report.rows=await rows.count()
  assert.equal(report.rows,32)
  assert.equal(await link.count(),1)
  assert.equal(await delivery.count(),1)
  assert.equal(await rows.filter({hasText:'Puffin takes'}).count(),0)
  assert.equal(await clock(),'7199')
  const search=p.locator('#reportSearch')
  await search.fill('no such delivery')
  assert.ok(await link.isHidden())
  await search.fill('Cargo delivered')
  assert.ok(await link.isVisible())
  await search.clear()
  await delivery.focus()
  await key('Tab')
  assert.ok(await link.locator('summary:focus-visible').count())
  await key('Enter')
  assert.ok(await link.evaluate(el=>el.open))
  report.delivery=await delivery.innerText()
  report.arrival=await delivery.getAttribute('data-stamp')
  report.change=await link.innerText()
  assert.match(report.change,/27:15 · Puffin takes Bergen’s delayed cargo.*32:15 instead of 29:15/)
  assert.equal(await clock(),'7199')
  await p.screenshot({path:out+'/earlier.jpg',quality:76})
  await link.locator('summary').click()
  assert.equal(await link.evaluate(el=>el.open),false)
  await link.locator('summary').click()
  assert.ok(await link.evaluate(el=>el.open))
  assert.equal(await clock(),'7199')
  await key('Escape')
  report.after=await readings()
  assert.deepEqual(report.after,report.before)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
