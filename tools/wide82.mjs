// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/wide82')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  const select=async selector=>{
    const el=p.locator('#planner '+selector)
    await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
    if(await el.getAttribute('aria-pressed')!=='true')await click(el)
    assert.equal(await el.getAttribute('aria-pressed'),'true')
  }
  await click(act('planner'))
  await select('[data-size=crossing]')
  await select('[data-preset="92"]')
  await select('[data-route=outer]')
  await select('[data-helm=auto]')
  summary.plan=await p.innerText('#sailingNote')
  summary.seed=Number(await p.inputValue('#encounterNumber'))
  assert.equal(summary.seed,92)
  assert.match(summary.plan,/Gale/i)
  await p.screenshot({path:resolve(out,'plan.png')})
  await click(act('launchPlan'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  assert.ok(await paused())
  await click(act('convoy'))
  await click(p.locator('#groupWatch [data-member=G1]'))
  await click(act('formation'))
  await p.waitForSelector('#formationLabels [data-ship]:visible')
  if(process.env.BASELINE){
    summary.css='#formationLabels { visibility:hidden !important }'
    await p.addStyleTag({content:summary.css})
  }else{
    await click(act('shipLabels'))
    assert.ok(await p.isHidden('#formationLabels'))
    await key('l')
    assert.ok(await p.isVisible('#formationLabels [data-ship]'))
    await key('l')
    assert.equal(await act('shipLabels').innerText(),'Show labels')
  }
  await click(p.locator('[data-rate="16"]'))
  await p.mouse.move(1,1)
  for(const stamp of ['01:00','02:00']){
    await p.keyboard.press('Space')
    for(const ms of [1000,1000,1000,750])await p.clock.fastForward(ms)
    await key('Space')
    await p.clock.fastForward(1800)
    await tick()
    const frame=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      rate:document.querySelector('[data-rate].active').dataset.rate,
      watch:document.querySelector('#watch').innerText,
      weather:document.querySelector('#weather').innerText,
      inset:document.querySelector('#map').getBoundingClientRect().toJSON(),
      viewport:document.querySelector('#sea').getBoundingClientRect().toJSON(),
      labels:[...document.querySelectorAll('#formationLabels [data-ship]')].map(e=>({ship:e.dataset.ship,visibility:e.checkVisibility({visibilityProperty:true})?'visible':'hidden',rect:e.getBoundingClientRect().toJSON()}))
    }))
    summary.steps.push(frame)
    const png=await p.screenshot({path:resolve(out,'wide-'+stamp.replace(':','')+'.png')})
    frame.hash=createHash('sha256').update(png).digest('hex')
    console.log(frame.clock,frame.watch,frame.weather)
    assert.equal(frame.clock.slice(0,5),stamp)
    assert.match(frame.watch,/convoy formation/i)
    assert.match(frame.weather,/Gale/i)
    assert.equal(frame.rate,'16')
    assert.equal(frame.labels.length,3)
    assert.ok(frame.labels.every(v=>v.visibility==='hidden'))
    assert.ok(await paused())
    assert.deepEqual(frame.inset,summary.steps[0].inset)
    assert.deepEqual(frame.viewport,summary.steps[0].viewport)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'wide.json'),JSON.stringify(summary,null,2)+'\n')
}
