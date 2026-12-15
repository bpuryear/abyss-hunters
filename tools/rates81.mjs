// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/rates81')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  for(const rate of [1,32]){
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
  await click(act('chart'))
  await click(p.locator('[data-rate="'+rate+'"]'))
  await p.keyboard.press('Space')
  for(let n=0;n<64/rate;n++)await p.clock.fastForward(1000)
  await key('Space')
  async function inspect(label){
    assert.equal((await p.innerText('#clock')).slice(0,5),'01:04')
    assert.ok(await paused())
    await key('i')
    await p.waitForSelector('#convoySheet:visible')
    if(!await p.isVisible('[data-inspect=G1][aria-pressed=true]'))await click(p.locator('[data-inspect=G1]'))
    const text=await p.innerText('#convoySheet')
    summary.steps.push({label,rate,text})
    assert.match(text,/Heavy seas/i)
    assert.equal(text,summary.steps[0].text)
    await p.screenshot({path:resolve(out,label+'.png')})
    await key('Escape')
  }
  await inspect('rate'+rate)
  if(rate===32){
    await key('Escape')
    await click(act('quit'))
    await click(act('leaveBattle'))
    await p.waitForSelector('#home [data-act=continueBattle]:visible')
    await p.reload()
    await click(act('continueBattle'))
    await inspect('reload')
  }
  await p.close()
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'rates.json'),JSON.stringify(summary,null,2)+'\n')
}
