// Run at the repository root. Requires the standalone build.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core133')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const width=Number(process.env.WIDTH||1280),height=width*9/16
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),captures:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const saves=()=>p.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('abyss.single.')))
  assert.deepEqual(await saves(),[])
  await p.clock.pauseAt(new Date(+start+120000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(b=>{
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+b.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  async function shot(name){
    await p.mouse.move(2,2)
    await tick(150)
    const capture=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const clipped=[...document.querySelectorAll('#panel[open],#panel[open] button,#dispatchDesk')].filter(el=>{
        if(!el.getClientRects().length)return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(el=>el.id||el.innerText)
      return {clipped,dialog:by('panel').open?by('panel').innerText:null,time:by('clock').innerText}
    })
    report.captures.push({name,...capture})
    console.log(name,capture.clipped,capture.time)
    await p.screenshot({quality:88,path:resolve(out,name+'.jpg')})
    return capture
  }
  if(await p.isVisible('#newPatrol')){
    if(!await p.isVisible('#training'))await click('#newPatrol')
    await click('#training')
  }else await click('[data-act=planner]')
  await shot('planner')
  if(!process.env.BASELINE){
    await click('[data-act=dispatchDrill]')
    const first=await shot('relief')
    assert.match(first.dialog,/845 m/)
    await click('[data-seed="60"]')
    await shot('recall')
    await p.locator('#dispatchAt').focus()
    await p.keyboard.press('End')
    const later=await shot('later')
    assert.match(later.dialog,/1,092 m/)
    if(width===1280){
      await click('[data-seed="45"]')
      await p.keyboard.press('Tab')
      await p.locator('#dispatchAt').focus()
      for(let i=0;i<30;i++)await p.keyboard.press('ArrowLeft')
    }
    await click('[data-course="repair"]')
    if(await p.isVisible('#dispatchStart')){
      assert.equal(await p.getAttribute('[data-course="repair"]','aria-pressed'),'true')
      assert.equal(await p.isVisible('#game'),false)
      await click('#dispatchStart')
    }
    const paused=await shot('orders')
    assert.match(paused.time,width===1280?/01:30/:/02:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(!await p.isVisible('[data-rate="32"]'))await click('[data-act=rate]')
    await click('[data-rate="32"]')
    await p.keyboard.press('Space')
    for(let i=0;i<100&&!(await p.innerText('#clock')).startsWith('03:');i++){
      if(await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
      await tick(200)
    }
    if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
    const after=await shot('after')
    assert.match(after.time,/03:/)
    assert.ok(!await p.isVisible('#review'))
  }
  assert.deepEqual(await saves(),[])
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.captures.flatMap(c=>c.clipped),[])
}finally{
  await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
