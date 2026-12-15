// Check the last second before Fjord arrives with the group in Norway.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const raw='[41,28,778,[[0,"ocean197-2",0,"manual"]],1357001430]'
const out=process.env.OUT||'docs/evidence/core198/arrival'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1152,height:720}
const log={viewport,raw,browser:browser.version(),runs:[],errors:[]}
async function trial(file,expected){
  const body=await readFile(file)
  const run={sha256:createHash('sha256').update(body).digest('hex')}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(save=>localStorage.setItem('abyss.single.1',save),raw)
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=continueBattle]')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>+document.getElementById(k).value))
  const paused=()=>p.isVisible('[data-act=pause].active')
  assert.ok(await paused())
  run.start=await p.innerText('#clock')
  assert.match(run.start,/^12:58 /)
  run.orders=await orders()
  await click('[data-act=nextEvent]')
  run.arrival=await p.innerText('#clock')
  run.hint=await p.innerText('#hint')
  run.follow=await p.innerText('#inspectConvoy')
  assert.match(run.arrival,/^12:59 /)
  assert.ok(await paused())
  await p.keyboard.press('i')
  await tick(150)
  run.selected=await p.innerText('#convoySheet [data-inspect][aria-pressed=true] b')
  run.text=await p.innerText('#memberReport')
  assert.equal(run.selected,expected)
  assert.match(run.follow,new RegExp(expected))
  assert.deepEqual(await orders(),run.orders)
  assert.equal(await p.innerText('#clock'),run.arrival)
  await p.close()
}
try{
  await trial(process.env.BASELINE||'../Abyss-0.197.0.html','Bergen')
  await trial(process.env.BUILD||'dist/Abyss.html','Fjord')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
