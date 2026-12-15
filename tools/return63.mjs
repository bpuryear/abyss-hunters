// node tools/return63.mjs · BUILD and OUT can point to a prior offline build and separate evidence.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const file=n=>fileURLToPath(new URL(n,import.meta.url))
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex')
const out=process.env.OUT||file('../docs/evidence/core63/return/')
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const viewport={width:1280,height:720}
const summary={chromium:b.version(),viewport,sha256:sha256(body),steps:[],errors:[],passed:false}
try{
  const p=await b.newPage({viewport})
  p.setDefaultTimeout(30000)
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text().slice(0,500))})
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const button=act=>p.locator('[data-act="'+act+'"]:visible').last()
  const click=async act=>{
    const el=button(act)
    await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
    const r=await el.boundingBox()
    assert.ok(r,'Hidden '+act)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  const key=k=>p.keyboard.press(k)
  const shot=async name=>{
    await p.mouse.move(1,1)
    await p.clock.fastForward(100)
    const photo=await p.isVisible('#photoTools')
    const state={
      name,photo,clock:await p.textContent('#clock'),
      subject:photo?await p.textContent('#subject'):await p.textContent('#watch span'),
      paused:await p.locator('[data-act=pause]').evaluate(el=>el.classList.contains('active')),
      matched:await p.getAttribute('[data-act=common]','aria-pressed'),
      orbit:photo?await p.inputValue('#orbit'):null
    }
    await p.screenshot({path:join(out,name+'.png')})
    // A canvas bounding-box capture otherwise includes the map, HUD and
    // keyboard focus ring. Preserve layout and save the unmodified UI above.
    const clip=await p.locator('#sea').boundingBox()
    assert.ok(clip&&clip.width>0&&clip.height>0)
    const png=await p.screenshot({clip,path:join(out,name+'-sea.png'),
      style:'#stage > :not(#sea){visibility:hidden!important}'})
    state.sea=sha256(png)
    summary.steps.push(state)
    console.log(name,state.clock,state.subject,state.sea)
    return state
  }
  await click('ocean')
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(80)
  const initialClock=await p.textContent('#clock')
  for(const [prefix,exit,matched] of [['normal','Escape','false'],['matched','p','true']]){
    if(matched==='true')await click('common')
    const before=await shot(prefix+'-before')
    assert.ok(before.paused&&!before.photo)
    assert.equal(before.clock,initialClock)
    assert.equal(before.subject,'Watching Sable')
    assert.equal(before.matched,matched)
    if(matched==='true')assert.notEqual(before.sea,summary.steps[0].sea,'Match scale did not change the view')
    await key('p')
    await p.waitForSelector('#photoTools:visible')
    assert.equal(await p.textContent('#subject'),'Sable')
    await p.selectOption('#orbit','overhead')
    const overhead=await shot(prefix+'-overhead')
    assert.equal(overhead.orbit,'overhead')
    assert.equal(overhead.clock,before.clock)
    await click('switchBoat')
    const switched=await shot(prefix+'-switched')
    assert.ok(switched.photo&&switched.subject)
    assert.notEqual(switched.subject,overhead.subject)
    assert.notEqual(switched.sea,overhead.sea,'Switch boat did not change the rendered photo')
    assert.equal(switched.clock,before.clock)
    await key(exit)
    const after=await shot(prefix+'-after')
    assert.ok(!after.photo&&after.paused)
    assert.equal(after.clock,before.clock)
    assert.equal(after.subject,before.subject)
    assert.equal(after.matched,before.matched)
    assert.equal(after.sea,before.sea,'Paused sea pixels changed after '+exit)
  }
  assert.deepEqual(summary.errors,[])
  summary.passed=true
}catch(error){
  summary.failure=error.message
  throw error
}finally{
  await b.close()
  await writeFile(join(out,'return.json'),JSON.stringify(summary,null,2)+'\n')
}
