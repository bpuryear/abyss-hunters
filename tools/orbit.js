import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/orbit28')
await mkdir(out,{recursive:true})
const start=performance.now()
let last=start
function mark(label){
  const now=performance.now()
  console.log(label,Math.round(now-last)+'ms',Math.round(now-start)+'ms total')
  last=now
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(90000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const screen=name=>p.screenshot({path:resolve(out,name+'.png')})
  await action('single').waitFor()
  mark('Title ready')
  // Activate both UI controls in one browser task, before the first game tick.
  await action('single').evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('[data-act=pause].active')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const time=await p.innerText('#clock')
  assert.match(time,/^00:00/)
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
  await screen('exterior')
  mark('Exterior '+time)
  await action('photo').click()
  await p.selectOption('#orbit','beam')
  assert.match(await p.innerText('#subject'),/sable/i)
  await screen('photo')
  mark('Broadside in photo mode')
  const pending=p.waitForEvent('download')
  await action('capture').click()
  const download=await pending
  const path=resolve(out,'beam.png')
  await download.saveAs(path)
  const png=await readFile(path)
  assert.equal(png.readUInt32BE(16),1280)
  assert.equal(png.readUInt32BE(20),720)
  mark('Native broadside PNG')
  await action('leavePhoto').click()
  assert.equal(await p.innerText('#clock'),time)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  if(process.env.LIVE){
    // Sample real callback cadence including game UI, motion and rendering.
    // Keep the paused captures above independent from wall-clock drift.
    const live=await p.evaluate(async ms=>{
      const clock=()=>document.getElementById('clock').innerText
      const startClock=clock()
      document.querySelector('[data-act=pause]').click()
      const intervals=[]
      const now=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
      let first=performance.now(),last=first
      while(last-first<ms){
        const t=await now()
        intervals.push(t-last)
        last=t
      }
      const endClock=clock()
      document.querySelector('[data-act=pause]').click()
      const duration=last-first
      intervals.sort((a,b)=>a-b)
      return {startClock,endClock,duration,callbacks:intervals.length,fps:1000*intervals.length/duration,
        p95:intervals[Math.floor(.95*intervals.length)],worst:intervals.at(-1)}
    },Number(process.env.LIVE)*1000)
    console.log(JSON.stringify(live))
    assert.notEqual(live.startClock,live.endClock)
  }
  if(process.env.INCIDENT){
    await action('chart').click()
    await action('nextEvent').click()
    await p.waitForSelector('[data-act=pause].active')
    assert.match(await p.innerText('#clock'),/^01:15/)
    await action('external').click()
    await p.waitForSelector('#sea:visible')
    await p.waitForSelector('#battle.leaking')
    await screen('incident')
    const layout=await p.locator('#battle').evaluate(el=>({
      height:el.clientHeight,content:el.scrollHeight,
      alert:getComputedStyle(document.getElementById('faults')).color
    }))
    console.log('Exterior incident',layout)
    assert.equal(layout.alert,'rgb(255, 174, 131)')
    assert.ok(layout.content<=layout.height+1,'First incident needs panel scrolling')
    await action('damage').click()
    await p.waitForSelector('#damageSheet[data-ready=true]')
    await action('close').click()
    assert.match(await p.innerText('#clock'),/^01:15/)
  }
  assert.deepEqual(errors,[])
  console.log(build,out)
}finally{await browser.close()}
