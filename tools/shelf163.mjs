// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(baseline?'docs/evidence/core163/baseline':'docs/evidence/core163')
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
    await p.screenshot({path:out+'/'+name+'.jpg',quality:91})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('planner')
  await click('[data-route=outer]')
  await click('#areaMap')
  await shot('area')
  if(!baseline){
    await click('#practiceDepth')
    const stats=()=>p.innerText('.shelfStats')
    const read=async name=>{
      await shot(name)
      log[name]={stats:await stats(),message:await p.innerText('#shelf p')}
      console.log(name,log[name])
      assert.ok(await p.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight))
    }
    await read('start')
    await click('#shelfStep')
    const frozen=await stats()
    await tick(1000)
    assert.equal(await stats(),frozen)
    assert.match(frozen,/1 s/)
    const run=async seconds=>{
      await click('#shelfPlay')
      for(let i=0;i<seconds/2;i++)await tick(250)
    }
    await run(80)
    await read('scrape')
    assert.match(log.scrape.message,/scraping/)
    await click('#shelfPlay')
    const paused=await stats()
    await tick(2000)
    assert.equal(await stats(),paused)
    await click('#shelfReset')
    await p.selectOption('#shelf [aria-label=Speed]','0')
    await p.fill('#shelf input','195')
    await run(120)
    await read('stress')
    assert.match(log.stress.message,/stress rising/)
    await p.selectOption('#shelf header select','250')
    await p.fill('#shelf input','10')
    await run(120)
    await read('gap')
    assert.match(log.gap.message,/Unknown coverage/)
    assert.equal(await p.innerText('#shelfPlay'),'Run')
    assert.ok(await p.isDisabled('#shelfPlay'))
    await click('#shelfStep')
    assert.match(await p.innerText('#shelf p'),/Select Astern/)
    await p.selectOption('#shelf [aria-label=Speed]','-8')
    await click('#shelfStep')
    assert.doesNotMatch(await p.innerText('#shelf p'),/Unknown/)
    await p.selectOption('#shelf header select','0')
    await p.fill('#shelf input','0')
    await run(200)
    await read('coast')
    assert.match(log.coast.message,/Select Astern/)
    await click('#practiceDepth')
    await click('#practiceDepth')
    await click('#shelfPlay')
    await p.keyboard.press('Escape')
    await tick(500)
    assert.ok(!await p.isVisible('#shelf'))
    assert.equal(await p.getAttribute('[data-route=outer]','aria-pressed'),'true')
    await act('launchPlan')
    await act('chart')
    assert.ok(await p.isVisible('#clock'))
    await shot('underway')
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
