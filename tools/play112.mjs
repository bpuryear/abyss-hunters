// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/play112')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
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
  const shot=async name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:72})
  await click(act('planner'))
  if(await p.isVisible('[data-brief=watch]'))await click(p.locator('[data-brief=watch]'))
  const gale=p.locator('[data-preset="15"]')
  assert.match(await gale.innerText(),/Gale/i)
  await click(gale)
  assert.equal(await p.inputValue('#encounterNumber'),'15')
  assert.match(await act('launchPlan').innerText(),/Begin patrol/i)
  await click(p.locator('[data-route=north]'))
  await click(p.locator('[data-helm=auto]'))
  const note=summary.note=await p.innerText('#sailingNote')
  console.log(note)
  assert.match(note,/North 210 s · Outer 12 s/)
  await shot('plan')
  summary.overflow=await p.locator('#panel').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
  await click(act('launchPlan'))
  if(!await paused())await p.keyboard.press('Space')
  await p.waitForSelector('#map:visible')
  const done=()=>p.isVisible('#reviewTime')
  let transfer=false
  for(let i=0;i<24&&!await done();i++){
    const seek=!transfer
    if(seek)await p.keyboard.press('n')
    else{
      await click(p.locator('[data-rate="32"]:visible'))
      if(await paused())await p.keyboard.press('Space')
    }
    await tick()
    for(let j=0;j<300&&!await paused()&&!await done();j++)await p.clock.fastForward(1000)
    if(await done())break
    const time=(await p.innerText('#clock')).slice(0,5)
    const alert=await p.innerText('#hint')
    summary.steps.push({time,alert,mode:seek?'N':'32x'})
    console.log(time,alert)
    if(time==='01:00')await shot('orders')
    if(time==='03:00')await shot('handover')
    if(/Pilot moved/i.test(alert)){
      transfer=true
      await shot('pilot')
    }
  }
  await shot('result')
  assert.ok(await done())
  const result=summary.result=await p.innerText('#panel')
  console.log(result.slice(0,900))
  assert.match(result,/Passage cleared/i)
  assert.match(result,/Fjord solo · 10:43/)
  assert.match(result,/Hold 210 → 12 s/)
  assert.match(result,/18:21 OF 22:00/i)
  assert.ok(summary.steps.some(e=>e.time==='01:00'&&/Recall/i.test(e.alert)))
  assert.ok(summary.steps.some(e=>e.time==='03:00'&&/Recall acknowledged/i.test(e.alert)))
  assert.ok(summary.steps.some(e=>e.mode==='N'&&/North 12 s · Outer 210 s/.test(e.alert)))
  assert.deepEqual(summary.overflow,[0,0])
  if(await p.isVisible('[data-act=nextWatch]')){
    await click(act('shuffleBattle'))
    await p.waitForSelector('#sea:visible')
    await p.keyboard.press('Escape')
    const next=summary.next=await p.innerText('#panel')
    console.log('Next',next)
    assert.match(next,/Open ocean · North passage · Standard · auto helm/i)
    assert.notEqual(Number(next.match(/Encounter (\d+)/)[1])%3,0)
    await shot('next')
    await click(act('newBattle'))
    await click(act('nextWatch'))
    assert.ok(await paused())
    await p.keyboard.press('Escape')
    const watch=summary.watch=await p.innerText('#panel')
    console.log('Watch',watch)
    assert.equal(Number(watch.match(/Encounter (\d+)/)[1])%3,0)
    await shot('watch')
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'play.json'),JSON.stringify(summary,null,2)+'\n')
}
