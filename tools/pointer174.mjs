// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core174/pointer'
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
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('ocean')
  await act('chart')
  const paused=()=>p.isVisible('[data-act=pause].active')
  if(await paused())await p.keyboard.press('Space')
  await tick(1000)
  const state=()=>p.evaluate(()=>{
    const el=id=>document.getElementById(id)
    return {
      overview:el('map').classList.contains('overview'),
      paused:!!document.querySelector('[data-act=pause].active'),
      heading:el('heading').value,speed:el('speed').value,depth:el('depth').value,
      mode:el('helmMode').textContent,panel:el('panel').open
    }
  })
  const tap=async(button,overview)=>{
    const r=await p.locator('#map').boundingBox()
    const x=r.x+r.width*(overview ? .75 : .72)
    const y=r.y+r.height*(overview ? .34 : .68)
    await p.mouse.move(x,y)
    assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'map')
    assert.equal(await p.locator('#map').evaluate(el=>el.style.cursor),'crosshair')
    await p.mouse.click(x,y,{button})
    await tick(75)
  }
  for(const mode of ['local','overview']){
    const overview=mode==='overview'
    if(overview)await act('coast')
    const before=await state()
    assert.equal(before.overview,overview)
    assert.equal(before.paused,false)
    assert.equal(before.panel,false)
    assert.match(before.mode,/Manual/i)
    log[mode]={before}
    for(const button of ['right','middle']){
      await tap(button,overview)
      log[mode][button]=await state()
      assert.deepEqual(log[mode][button],before,mode+' '+button)
    }
    await shot(mode)
  }
  await tap('left',true)
  assert.deepEqual(await state(),log.local.before)
  await p.keyboard.press('Space')
  await tick(125)
  const before=await state()
  assert.equal(before.paused,true)
  const clock=await p.innerText('#clock')
  await tap('left',false)
  assert.deepEqual(await state(),{...before,panel:true})
  assert.ok(await p.isVisible('#detourPreview [data-act=confirmHeading]'))
  log.preview=await p.innerText('#detourPreview')
  await shot('preview')
  await p.keyboard.press('Escape')
  await tick(125)
  assert.deepEqual(await state(),before)
  assert.equal(await p.innerText('#clock'),clock)
  // Positive control: the same local point really does issue a new live course.
  await p.keyboard.press('Space')
  await tap('left',false)
  log.live=await state()
  assert.equal(log.live.paused,false)
  assert.notEqual(log.live.heading,before.heading)
  assert.ok(log.preview.includes(log.live.heading.padStart(3,'0')+'°'))
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
