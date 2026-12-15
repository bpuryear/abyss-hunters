// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(baseline?'docs/evidence/core159/baseline':'docs/evidence/core159/ui')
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
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('planner')
  const seed=1987
  await p.fill('#encounterNumber',String(seed))
  await click('[data-helm=manual]')
  await act('launchPlan')
  await act('chart')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const pause=async()=>{if(!await paused())await p.keyboard.press('Space')}
  const advance=async(rate,n,until)=>{
    await pause()
    await click('[data-rate="'+rate+'"]')
    for(let i=0;i<n;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
      if(until&&await until())break
    }
    await pause()
  }
  async function sheet(name){
    await p.keyboard.press('d')
    await tick(250)
    await p.locator('#damageSheet').waitFor({timeout:4000})
    await tick(250)
    log[name]={
      state:await p.innerText('.sheetLine'),
      bays:await p.innerText('.roomBar'),
      wear:baseline?null:await p.innerText('.strainStrip')
    }
    await shot(name)
  }
  await pause()
  await p.fill('#speed','0')
  await p.fill('#depth','195')
  await tick(125)
  await advance(32,7)
  await advance(8,4,()=>p.locator('#helm [data-act=pump]').isEnabled())
  await sheet('strain')
  if(!baseline)assert.match(log.strain.wear,/Helm/)
  await act('close')
  const pump=p.locator('#helm [data-act=pump]')
  if(baseline){
    await advance(8,1)
    await sheet('damaged')
    assert.match(log.damaged.state,/04:24/)
    assert.match(log.damaged.state,/dry/)
    assert.equal(await p.locator('.strainStrip').count(),0)
  }else{
    if(!await pump.isEnabled())await advance(8,20,()=>pump.isEnabled())
    assert.ok(await pump.isEnabled())
    await shot('leak')
    await sheet('damaged')
    assert.match(await p.innerText('[data-detail="1"]'),/Repair Helm/i)
    assert.match(await p.innerText('.strainAlert'),/current hull limit .* and falling/)
    const repair=await p.locator('[data-detail="1"]').boundingBox()
    assert.ok(repair&&repair.y+repair.height<=viewport.height)
    await act('close')
    await act('menu')
    await act('saveBattle')
    const save=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    const raw=await save()
    log.packet=JSON.parse(raw)
    assert.equal(log.packet[0],21)
    await p.reload()
    await act('continueBattle')
    assert.ok(await paused())
    await sheet('restored')
    assert.deepEqual(log.restored,log.damaged)
    assert.equal(await save(),raw)
    await act('close')
    await p.fill('#depth','100')
    await click('#helm [data-act=pump]')
    await advance(32,2)
    log.pump=await p.innerText('#bilge')
    await shot('pumping')
    assert.match(log.pump,/Water 0%.*Holding/)
    await sheet('work')
    for(let n=0;n<2;n++){
      await p.locator('[data-detail="1"]').scrollIntoViewIfNeeded()
      await click('[data-detail="1"]')
      await advance(32,2)
      if(!await pump.isEnabled()||n===1)break
      await sheet('stabilized')
    }
    await sheet('repaired')
    assert.equal(await pump.isEnabled(),false)
    assert.deepEqual(log.work.wear.match(/\d+%/g),log.repaired.wear.match(/\d+%/g))
    assert.match(log.repaired.state,/dry/i)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
