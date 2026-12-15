// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/desk121')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {fixture121} from './critical121.mjs'
const {state,raw}=fixture121(),seed=45,start=state.time,baseline=process.env.BASELINE==='1'
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed,time:start,raw,baseline,steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(300000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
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
  await click(act('continueBattle'))
  await tick()
  await p.mouse.move(1,1)

  await key('d')
  const shot=async name=>{
    await p.mouse.move(1,1)
    await tick()
    const sheet=await p.innerText('#damageSheet')
    summary.steps.push({name,sheet})
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:88})
    assert.ok(await paused())
    assert.match(sheet,/04:00/)
    return sheet
  }
  const first=await shot('before')
  if(!baseline){
    assert.match(first,/21:33/)
    await click(p.locator('[data-detail=resume]'))
    await key('d')
    await click(p.locator('[data-detail=cancelResume]'))
    const cancelled=await shot('cancelled')
    assert.match(cancelled,/Stay stopped/i)
    assert.match(cancelled,/1 kit left/i)
    assert.doesNotMatch(cancelled,/Restart queued/i)
    assert.ok(await p.isHidden('[data-detail=cancelResume]'))
    await click(p.locator('.lens [data-deck=support]'))
    assert.equal(await p.locator('#damageSheet').getAttribute('data-deck'),'support')
    await click(p.locator('.lens [data-deck=main]'))
    assert.equal(await p.locator('#damageSheet').getAttribute('data-deck'),'main')
  }
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'desk.json'),JSON.stringify(summary,null,2)+'\n')
}
