// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core174/focus'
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
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await click('[data-act=ocean]')
  await tick(250)
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await click('[data-act=chart]')
  const clock=await p.innerText('#clock')
  async function key(value){
    await p.keyboard.press(value)
    await tick(125)
  }
  async function record(name,expected,exterior,profile){
    const sample=await p.evaluate(()=>({
      focus:document.activeElement.id||document.activeElement.tagName,
      exterior:document.querySelector('#game').classList.contains('exterior'),
      profile:!document.querySelector('#depthAhead').hidden,
      clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active')
    }))
    log.steps.push({name,expected,...sample})
    assert.equal(sample.exterior,exterior,name)
    assert.equal(sample.profile,profile,name)
    assert.equal(sample.clock,clock,name)
    assert.ok(sample.paused,name)
    assert.ok(await p.isVisible('#'+expected),name)
  }
  await key('y')
  await p.locator('#aheadGraph').focus()
  await key('End')
  await record('scrub','aheadGraph',false,true)
  await key('y')
  await record('close profile','toggleAhead',false,false)
  await p.locator('#openReports').focus()
  await record('before switch','openReports',false,false)
  await key('v')
  await record('chart to exterior','openReports',true,false)
  // Start both directions on the same button, even on an unfixed build.
  await p.locator('#openReports').focus()
  await key('v')
  await record('exterior to chart','openReports',false,false)
  assert.deepEqual(log.errors,[])
  for(const step of log.steps)assert.equal(step.focus,step.expected,step.name)
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
