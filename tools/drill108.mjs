// Run at the repository root. Requires the standalone build.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/drill108')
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
    await p.mouse.move(1,1)
    await tick(80)
    const data=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const panel=by('panel'),sheet=by('damageSheet')
      const ui=['[data-act=crewDrill]','#panel','#crewRecord','#watchHistory','#damageSheet','.roomBar button','.detailRow>*','.supportPump','.pumpPanel button']
      const clipped=[...document.querySelectorAll(ui.join(','))].filter(el=>{
        if(!el.getClientRects().length)return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(el=>el.id||el.innerText)
      return {time:by('clock').innerText.slice(0,5),dialog:panel.innerText,crew:by('crewRecord')?.innerText,
        live:sheet?.dataset.live,cursor:by('logClock')?.value,clipped}
    })
    report.captures.push({name,...data})
    console.log(name,data.time,data.live,data.crew,data.clipped)
    await p.screenshot({quality:87,path:resolve(out,name+'.jpg')})
    return data
  }
  if(await p.isVisible('#newPatrol')){
    if(!await p.isVisible('#training'))await click('#newPatrol')
    await click('#training')
  }else await click('[data-act=planner]')
  await shot('planner')
  await click('[data-act=crewDrill]')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  const initial=await shot('initial')
  assert.equal(initial.time,'03:03')
  assert.equal(initial.live,'false')
  assert.match(initial.dialog,/Workshop/i)
  assert.match(initial.dialog,/Held|Suspended/i)
  assert.equal(await p.getAttribute('[data-support="0"]','aria-pressed'),'true')
  if(process.env.PUMPS==='1'){
    assert.match(initial.dialog,/Limit to 15s to keep time for Workshop/)
    const toggle=p.locator('.supportPump')
    const bounds=await toggle.boundingBox()
    await click('.supportPump')
    const running=await shot('pumping')
    assert.deepEqual(await toggle.boundingBox(),bounds)
    assert.match(running.dialog,/Stop pumps/)
    assert.match(running.dialog,/Pumping/)
    assert.equal(running.time,'03:03')
    assert.equal(running.live,'false')
    assert.equal(await p.getAttribute('[data-support="0"]','aria-pressed'),'true')
    await click('.supportPump')
    assert.equal(await p.innerText('#panel'),initial.dialog)
    await click('[data-support="2"]')
    await click('[data-act=sheetClock]')
    await tick(1000)
    await click('.supportPump')
    assert.equal(await p.getAttribute('#damageSheet','data-live'),'true')
    assert.equal(await p.getAttribute('[data-support="2"]','aria-pressed'),'true')
    assert.match(await p.innerText('#damageSheet'),/Limit to 14s/)
    await click('.supportPump')
    await click('[data-act=sheetClock]')
    await click('#panel [data-act=close]')
    await click('[data-act=nextEvent]')
    for(let n=0;n<20&&!await p.isVisible('[data-act=pause].active');n++)await tick(200)
    report.stop=await p.innerText('#hintText')
    console.log(report.stop,await p.innerText('#clock'))
    assert.match(report.stop,/Workshop/)
    await p.keyboard.press('Shift+d')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    const last=await shot('last')
    assert.equal(last.time,'03:18')
    assert.match(last.dialog,/Pause now to keep time for Workshop/)
    await click('[data-support="-1"]')
    assert.match(await p.innerText('#damageSheet'),/42s left/i)
  }else if(process.env.KIT==='1'){
    await click('[data-support="1"]')
    if(process.env.DECK_PUMP==='1')await click('.supportPump')
    else{
      await click('#panel [data-act=close]')
      await p.keyboard.press('b')
      await p.keyboard.press('Shift+d')
      await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    }
    async function work(seconds){
      await click('[data-act=sheetClock]')
      await tick(seconds*1000)
      if(await p.getAttribute('#damageSheet','data-live')==='true')await click('[data-act=sheetClock]')
    }
    await work(15)
    const ready=await shot('ready')
    assert.equal(ready.time,'03:18')
    assert.match(ready.dialog,/Pumping/)
    await click('[data-support="0"]')
    await work(42)
    const result=await shot('kit')
    assert.equal(result.time,'04:00')
    assert.match(result.dialog,/3 kits left/)
    await click('#panel [data-act=close]')
    await p.keyboard.press('k')
    const log=await shot('log')
    assert.match(log.crew,/Workshop.*Done/)
    assert.match(log.crew,/Quarters.*Done/)
  }else{
    await click('[data-support="2"]')
    assert.equal(await p.getAttribute('[data-support="2"]','aria-pressed'),'true')
    await click('[data-act=sheetClock]')
    const live=()=>p.getAttribute('#damageSheet','data-live')
    assert.equal(await live(),'true')
    for(let n=0;n<16;n++)await tick(1000)
    if(await live()==='true')await click('[data-act=sheetClock]')
    const support=await shot('support')
    assert.equal(support.time,'03:19')
    assert.equal(support.live,'false')
    await p.keyboard.press('Escape')
    await p.keyboard.press('k')
    const log=await shot('log')
    assert.equal(log.time,'03:19')
    assert.equal(log.cursor,'199')
    assert.match(log.crew,/1\s*s short/i)
    assert.match(support.dialog,/1\s*s short/i)
  }
  report.saves=await saves()
  assert.deepEqual(report.saves,[])
  assert.deepEqual(report.captures.flatMap(c=>c.clipped),[])
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
