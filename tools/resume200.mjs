// Compare with BUILD=../Abyss-0.199.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.199.0.html')??false
const out=process.env.OUT||'docs/evidence/core200/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})

const log={runs:[],baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))

  await p.keyboard.press('v')
  await tick(150)
  const run={viewport}
  log.runs.push(run)
  async function state(){
    return {
      paused:await p.isVisible('[data-act=pause].active'),
      chart:await p.isVisible('#map')&&!await p.isVisible('#game.exterior'),
      clock:await p.innerText('#clock'),
      mode:await p.textContent('#helmMode'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')}
    }
  }
  run.initial=await state()
  await click('#speedControls button:last-child')
  run.saved=await state()
  assert.notEqual(run.saved.orders.speed,run.initial.orders.speed)
  assert.ok(run.saved.paused&&run.saved.chart)
  await click('[data-act=menu]')
  await click('[data-act=saveBattle]')
  await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:5000})
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const resume='[data-act=continueBattle]'
  async function hover(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r)
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
    await tick(250)
  }
  await hover(resume)
  run.title=await p.innerText('.menuBrief')
  await p.screenshot({path:out+'/title-'+viewport.width+'.jpg',quality:85})
  if(!baseline){
    assert.ok(await p.isVisible('#menuRecap'))
    run.recap=await p.innerText('#menuRecap')
    assert.match(run.recap,/Speed/)
    assert.match(run.title,/East closes in 12:58 · Chart paused · Space to resume/)
    const hint=await p.locator("#menuHint").boundingBox()
    const next=await p.locator(".menuColumns").boundingBox()
    assert.ok(hint.y+hint.height<=next.y)
    assert.ok(run.recap.includes(run.saved.orders.speed+' kn'))
    await hover('[data-act=ocean]')
    assert.ok(!await p.isVisible('#menuRecap'))
    await hover(resume)
    assert.equal(await p.innerText('#menuRecap'),run.recap)
  }
  await click(resume)
  await tick(300)
  run.restored=await state()
  assert.deepEqual(run.restored,run.saved)
  await p.close()
}
try{
  await check({width:1152,height:720})
  await check({width:1440,height:900})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
