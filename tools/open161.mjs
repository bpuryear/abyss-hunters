// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(baseline?'docs/evidence/core161/ui/baseline':'docs/evidence/core161/ui')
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
  const setRate=async rate=>{
    const selector='[data-rate="'+rate+'"]'
    if(await p.isVisible(selector))return click(selector)
    for(let i=0;i<6;i++){
      if(await p.innerText('[data-act=rate]')===rate+'×')return
      await act('rate')
    }
    assert.fail('Time control did not reach '+rate+'×')
  }
  const advance=async(rate,n,until)=>{
    await pause()
    await setRate(rate)
    for(let i=0;i<n;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
      if(until&&await until())break
    }
    await pause()
  }
  const monitor=p.locator('#listening')
  const reference=baseline?null:JSON.parse(await readFile(process.env.REFERENCE||'docs/evidence/core161/ui/baseline/report.json','utf8'))
  if(reference)assert.deepEqual(reference.viewport,viewport)

  async function key(k){
    await p.keyboard.press(k)
    await tick(125)
  }
  async function select(mode){
    await click('[data-listen='+mode+']')
    assert.equal(await monitor.locator('[data-listen][aria-pressed=true]').count(),1)
    assert.equal(await p.getAttribute('[data-listen='+mode+']','aria-pressed'),'true')
  }
  async function sample(name){
    log[name]={clock:await p.innerText('#clock'),depth:await p.innerText('#depthVal'),stress:await p.innerText('#helmColumn')}
    await shot(name)
    if(baseline)return
    assert.ok(await monitor.isVisible())
    assert.deepEqual(log[name],reference[name])
    log[name].reading=await monitor.innerText()
    log[name].topOverflow=await p.locator("#top").evaluate(el=>el.scrollWidth-el.clientWidth)
    assert.ok(log[name].topOverflow<=1)
    const readings=await monitor.locator('dd').allTextContents()
    assert.match(log[name].reading,/Paused/)
    assert.ok(readings[0].includes(log[name].stress.match(/Stress (.+%)/)[1]))
    assert.ok(readings[3].includes(log[name].depth))
    if(name==='leak')assert.match(readings[1],/Helm/)
    if(name==='pumps')assert.match(readings[2],/Pumps on/)
    const bounds=await monitor.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return [r.left,r.top,innerWidth-r.right,innerHeight-r.bottom,el.clientWidth-el.scrollWidth,el.clientHeight-el.scrollHeight]
    })
    log[name].bounds=bounds
    assert.ok(bounds.every(n=>n>=-1),name+' bounds '+bounds)
  }
  await pause()
  if(!baseline){
    await key('u')
    assert.ok(await monitor.isVisible())
    for(const mode of ['drive','water','mix','hull'])await select(mode)
    assert.ok(await paused())
  }
  await sample('initial')
  await p.fill('#speed','0')
  await p.fill('#depth','195')
  await tick(125)
  await advance(32,6)
  await sample('stress')
  assert.match(log.stress.stress,/Stress [1-9]/)
  if(!baseline){
    const original=await monitor.boundingBox()
    await click('#listening [data-dock]')
    const moved=await monitor.boundingBox()
    assert.ok(moved.x<original.x&&moved.x>=0)
    assert.equal(await monitor.getAttribute('data-focus'),'hull')
    await shot('left')
    await click('#listening [data-dock]')
    assert.equal((await monitor.boundingBox()).x,original.x)
  }
  await advance(8,9)
  await sample('leak')
  assert.ok(await p.locator('#helm [data-act=pump]').isEnabled())
  await p.fill('#depth','100')
  await click('#helm [data-act=pump]')
  await advance(32,2)
  await sample('pumps')
  if(!baseline){
    await setRate(1)
    await key('Space')
    assert.ok(!await paused())
    assert.match(await monitor.innerText(),/Live/)
    await shot('live')
    await key('i')
    assert.ok(await p.isVisible('#convoySheet'))
    assert.ok(await monitor.isHidden())
    await key('Escape')
    assert.ok(await monitor.isVisible())
    assert.equal(await monitor.getAttribute('data-focus'),'hull')
    await key('Space')
    assert.ok(await paused())
    await key('Escape')
    assert.ok(await monitor.isHidden())
    assert.equal(await p.isVisible('#panel'),false)
    await act('listen')
    assert.ok(await monitor.isVisible())
    assert.equal(await monitor.getAttribute('data-focus'),'mix')
    await key('u')
    assert.ok(await monitor.isHidden())
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
