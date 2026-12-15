import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core199/solo'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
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
  await p.fill('#encounterNumber','7')
  await click('#areaMap')
  await click('[data-area="'+region+'"]')
  await click('#sailArea')
  run.location=await p.innerText('#areaMap')
  run.seed=await p.inputValue('#encounterNumber')
  assert.equal(run.seed,'7')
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
  await p.keyboard.press('Space')
  for(let i=0;i<5;i++)await tick(1000)
  if(!await paused())await key('Space')
  run.time=await time()
  assert.equal(run.time,160)
  await key('i')
  const report=p.locator('#memberReport > span')
  run.detail=await report.innerText()
  run.bounds=await report.evaluate(el=>{
    const range=document.createRange()
    range.selectNodeContents(el)
    return Array.from(range.getClientRects(),r=>{
      const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,visible:el.contains(document.elementFromPoint(x,y))}
    }).filter(r=>r.right>r.left)
  })
  await p.screenshot({path:out+'/detail.jpg',quality:75})
  assert.match(run.detail,/Current waits · East 210 s · West 12 s\nIf Fjord reaches the pilot alone\nEast 12 s · West 210 s/)
  assert.ok(run.bounds.length>=6)
  for(const r of run.bounds)assert.ok(r.visible&&r.left>=0&&r.right<=viewport.width&&r.top>=0&&r.bottom<=viewport.height)
  assert.deepEqual(await orders(),initial)
}
try{
  await check({width:1152,height:720})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
