// Compare with BUILD=../Abyss-0.196.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.196.0.html')??false
const out=process.env.OUT||'docs/evidence/core197/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
async function check(viewport){
  const run={viewport}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const region=2
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  await click('[data-act=planner]')
  await p.fill('#encounterNumber','5')
  await click('#areaMap')
  await click('[data-area="'+region+'"]')
  await click('#sailArea')
  run.location=await p.innerText('#areaMap')
  run.seed=await p.inputValue('#encounterNumber')
  assert.equal(run.seed,'5')
  await click('[data-act=launchPlan]')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.match(run.location,/Norwegian Sea/)
  const key=async k=>{await p.keyboard.press(k);await tick(150)}
  await key('v')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>+document.getElementById(k).value))
  const initial=run.initial=await orders()
  assert.deepEqual(initial,[36,9,38])
  await click('[data-rate="32"]')
  const time=async()=>{const [m,s]=(await p.innerText('#clock')).slice(0,5).split(':');return +m*60+ +s}
  for(const [name,target] of [['closed',64],['convoy',160],['reopened',192]]){
    for(let i=0;i<30&&await time()<target;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
    }
    if(!await paused())await key('Space')
    const state=run[name]={time:await time(),orders:await orders(),history:await p.innerText('#history')}
    console.log(state)
    assert.ok(await paused()&&await p.isVisible('#history'))
    assert.ok(state.time>=target&&state.time<=target+18)
    assert.deepEqual(state.orders,initial)
    if(name==='convoy'){
      await key('i')
      state.sheet=await p.innerText('#panel')
      console.log(state.sheet)
      assert.equal(state.sheet.includes('If Fjord reaches the pilot alone\nEast 12 s · West 210 s'),!baseline)
      await p.screenshot({path:out+'/convoy.jpg',quality:65})
      await key('Escape')
      continue
    }
    assert.equal(state.history.includes('Bergen · Berth '+name),!baseline)
    if(!baseline){
      state.stamp=await p.locator('#history div:visible').filter({hasText:'Bergen · Berth '+name}).first().getAttribute('data-stamp')
      assert.equal(state.stamp,name==='closed'?'01:00':'03:01')
    }
    await p.screenshot({path:out+'/'+name+'.jpg',quality:72})
  }
  await key('k')
  run.log=await p.innerText('#panel')
  for(const name of ['closed','reopened'])assert.equal(run.log.includes('Bergen · Berth '+name),!baseline)
  await p.screenshot({path:out+'/watch.jpg',quality:72})
}
try{
  await check({width:1152,height:720})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
