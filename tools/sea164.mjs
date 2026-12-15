// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core164/sea'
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
  await tick(250)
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
  await pause()
  const snap=async name=>{
    await tick(500)
    const detail={depth:await p.innerText('#depthVal'),direction:await p.innerText('#lookDirection'),clock:await p.innerText('#clock'),sea:await p.isVisible('#sea')}
    console.log(name,detail);log[name]=detail
    await shot(name)
  }
  await snap('under')
  await act('chart')
  await p.fill('#speed','0')
  await p.fill('#depth','0')
  await advance(32,3)
  await act('external')
  await snap('surface')
  const east=async(target,name)=>{
    const degrees=Number((await p.innerText('#lookDirection')).match(/\d+/)?.[0]||0)
    let dx=((target-degrees+540)%360-180)/(.006*180/Math.PI)
    const x=dx>0?410:905,y=192
    await p.mouse.move(x,y);await p.mouse.down()
    await p.mouse.move(x+dx,y);await p.mouse.up()
    await tick(500)
    await snap(name)
  }
  await east(90,'east')
  await east(125,'southeast')
  assert.deepEqual(log.errors,[]);assert.equal(log.surface.depth,'0 m');assert.ok(log.under.sea)
}finally{
 await writeFile(out+'/report.json',JSON.stringify(log,null,2))
 await b.close()
}
