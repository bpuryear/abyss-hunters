// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(baseline?'docs/evidence/core160/baseline':'docs/evidence/core160/ui')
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
  await pause()
  const inspect=async(name)=>{
    await act('convoyReport')
    await click('[data-inspect=G2]')
    const status=await p.innerText('#memberReport')
    if(!baseline){
      assert.match(status,/Over ground/)
      assert.match(status,/Through water/)
      assert.match(status,/Current to/)
    }
    log[name]=status
    log[name+'Bounds']=await p.evaluate(()=>{
      const panel=document.querySelector('#panel')
      return [panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]
    })
    await shot(name)
    if(!baseline)assert.deepEqual(log[name+"Bounds"],[0,0])
    await act('readCivilian')
    return status
  }
  if(!baseline){
    log.own=await p.innerText("#groundTrack")
    assert.match(log.own,/Ground .*kn/)
    await act("helmSize")
    await shot("compact")
    await act("helmSize")
  }
  await inspect('initial')
  await advance(32,8)
  await shot('live')
  const info=await inspect('underway')
  assert.notEqual(info,log.initial)
  if(!baseline){
    assert.match(await p.innerText('#openReading'),/Ground/)
    await act('menu')
    await act('saveBattle')
    const raw=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    assert.equal(JSON.parse(raw)[0],22)
    await p.reload()
    await act('continueBattle')
    assert.equal(await inspect('restored'),info)
    await advance(32,8)
    await inspect('later')
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
