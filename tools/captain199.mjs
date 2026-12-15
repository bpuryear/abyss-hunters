// Compare with BUILD=../Abyss-0.198.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.198.0.html')??false
const out=process.env.OUT||'docs/evidence/core199/'+(baseline?'before':'play')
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
  const decision=baseline?'Fjord leaves for pilot':'Fjord waits for Bergen'
  for(const [name,target] of [['closed',64],['convoy',160],['reopened',192]]){
    for(let i=0;i<30&&await time()<target;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
    }
    if(!await paused())await key('Space')
    const state=run[name]={time:await time(),orders:await orders(),history:await p.innerText('#history')}
    assert.ok(await paused()&&await p.isVisible('#history'))
    assert.equal(state.time,target)
    assert.deepEqual(state.orders,initial)
    const text=name==='convoy'?decision:'Bergen · Berth '+name
    assert.ok(state.history.includes(text),state.history)
    state.stamp=await p.locator('#history div:visible').filter({hasText:text}).first().getAttribute('data-stamp')
    assert.equal(state.stamp,({closed:'01:00',convoy:'02:00',reopened:'03:01'})[name])
    await p.screenshot({path:out+'/'+name+'.jpg',quality:61})
    if(name!=='reopened'){
      await key('i')
      state.sheet=await p.innerText('#panel')
      if(name==='closed')assert.doesNotMatch(state.sheet,/Fjord waits for Bergen|Fjord leaves for pilot|Left group/)
      else {
        assert.equal(state.sheet.includes('Left group at 02:00'),baseline)
        if(!baseline){
          assert.match(state.sheet,/Stayed with Bergen at 02:00/)
          assert.match(state.sheet,/Current waits · East 210 s · West 12 s/)
        }
        await p.screenshot({path:out+'/detail.jpg',quality:61})
      }
      await key('Escape')
      assert.deepEqual(await orders(),initial)
    }
  }
  await key('k')
  run.log=await p.innerText('#panel')
  for(const text of ['Bergen · Berth closed',decision,'Bergen · Berth reopened'])assert.ok(run.log.includes(text))
  assert.deepEqual(await orders(),initial)
  await p.screenshot({path:out+'/watch.jpg',quality:60})
}
try{
  await check({width:1152,height:720})
  if(!baseline){
    const prior=JSON.parse(await readFile('docs/evidence/core199/before/report.json','utf8'))
    assert.deepEqual(log.runs[0].closed,prior.runs[0].closed)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
