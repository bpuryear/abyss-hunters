// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core167/late'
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
  await pause()
  await act('chart')
  if(/on$/i.test(await p.innerText('[data-act=cuts]')))await act('cuts')
  await p.keyboard.press('q')
  await tick(250)
  assert.match(await p.innerText('[data-act=confirmPassage]'),/West/i)
  await act('confirmPassage')
  if(out.endsWith('/before'))assert.match(await p.innerText('#objective'),/West exit/i)
  else{
    assert.equal(await p.innerText('#objective:visible'),'Now · Hunt Petrel')
    assert.equal(await p.textContent('#alternateLane small:visible'),'◆ Return · West · 12 s')
  }
  await setRate(32)
  async function capture(name){
    const clock=await p.innerText('#clock')
    const text=await p.innerText(name==='end'?'#panel':'body')
    log[name]={clock,text}
    console.log(name,clock)
    await shot(name)
  }
  for(let i=0;i<100;i++){
    if(await p.isVisible('#retryMoment')){
      await capture('end')
      break
    }
    const [m,sec]=(await p.innerText('#clock')).split(' / ')[0].split(':').map(Number)
    const time=m*60+sec
    if(!log.mid&&time>=420)await capture('mid')
    if(!log.late&&time>=810)await capture('late')
    if(await paused())await p.keyboard.press('Space')
    await tick(1000)
  }
  assert.deepEqual(log.steps,['mid','late','end'])
  assert.deepEqual(log.errors,[])
  if(!out.endsWith('/before')){
    assert.match(log.end.text,/OPEN OCEAN · WEST EXIT/i)
    assert.match(log.late.text,/Flooding risk/i)
    assert.doesNotMatch(log.end.text,/East exit|Outer reach|starting passage|hold locked|03:00 position/i)
  }
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
