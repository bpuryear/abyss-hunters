// BUILD=dist/Abyss.html OUT=results/practice-focus50 node tools/practice-focus50.mjs
// Exercise the packaged practice dialog with keyboard activation and synthetic
// window blur/focus events. These events do not background the actual tab.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/practice-focus50')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],samples=[]
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(2,2)
  await p.clock.pauseAt(new Date(+now+60000))
  const key=k=>p.keyboard.press(k)
  const practice='[data-act=practice]',start='[data-drill=start]',hit='[data-drill=hit]'
  const pause='[data-drill=pause]',back='[data-act=practiceBack]',loadout='[data-act=loadout]'
  async function activate(selector){
    const b=p.locator(selector+':visible').last()
    assert.ok(await b.isEnabled(),selector+' disabled')
    await b.focus()
    await key('Enter')
  }
  async function focused(selector){
    const active=await p.evaluate(()=>document.activeElement.outerHTML.slice(0,140))
    assert.ok(await p.isVisible(selector+':focus'),'Expected focus on '+selector+', saw '+active)
  }
  const battle=()=>p.evaluate(()=>({
    time:document.querySelector('#clock').textContent,
    paused:!!document.querySelector('[data-act=pause].active'),
    rate:document.querySelector('[data-rate].active').dataset.rate,
    stock:document.querySelector('[data-act=loadout]').innerText
  }))
  async function capture(name){
    const sample={name,...await battle(),text:await p.innerText('#panel'),
      focus:await p.evaluate(()=>document.activeElement.dataset.drill||document.activeElement.dataset.act)}
    samples.push(sample)
    console.log(name,sample.time,sample.focus)
    await p.screenshot({path:resolve(out,name+'.png')})
    assert.deepEqual(errors,[])
  }

  await activate('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  await key('Space')
  await activate('[data-act=chart]')
  await activate('[data-rate="32"]')
  const initial=await battle()
  assert.ok(initial.paused&&initial.rate==='32')
  await activate(loadout)
  const stock=await p.locator('#wakePanel [data-card]').allInnerTexts()
  assert.equal(stock.length,3)
  async function returned(){
    assert.ok(await p.isVisible('#panel[open] #wakePanel'))
    await focused(practice)
    assert.equal(await p.locator('[data-drill]:visible,[data-act=practiceBack]:visible').count(),0)
    assert.deepEqual(await p.locator('#wakePanel [data-card]').allInnerTexts(),stock)
    assert.deepEqual(await battle(),initial)
  }

  await activate(practice)
  await activate(start)
  await focused(hit)
  // Start holding Enter before the first window. Playwright marks a second
  // down on the held key as auto-repeat, which must not activate Pulse.
  await p.keyboard.down('Enter')
  await p.clock.fastForward(1250)
  assert.ok(await p.isVisible(hit+'.ready'),'Expected the first practice window')
  await focused(hit)
  await p.keyboard.down('Enter')
  await p.keyboard.up('Enter')
  assert.equal(await p.innerText('#practiceScore'),'0/3','Holding Enter scored a beat')
  assert.match(await p.innerText(pause),/pause/i)
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  assert.match(await p.innerText(pause),/resume/i)
  const held=await p.innerText('#panel')
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await key('f')
  await p.clock.fastForward(20000)
  assert.equal(await p.innerText('#panel'),held,'Practice changed while awaiting manual resume')
  await capture('blur')
  await activate(pause)
  assert.match(await p.innerText(pause),/pause/i)
  await p.clock.fastForward(2000)
  assert.deepEqual(await battle(),initial)
  await capture('resumed')
  await key('Escape')
  await returned()
  await capture('back-to-loadout')

  // Re-enter through the restored focus, then use the explicit return button.
  await key('Enter')
  assert.ok(await p.isVisible(start))
  await activate(start)
  await focused(hit)
  await activate(pause)
  assert.match(await p.innerText(pause),/resume/i)
  await activate(back)
  await returned()
  await key('Enter')
  assert.ok(await p.isVisible(start))
  await key('Escape')
  await returned()
  await key('Escape')
  assert.ok(await p.isHidden('#panel'),'Second Escape should close the loadout')
  await focused(loadout)
  await p.clock.fastForward(1000)
  assert.deepEqual(await battle(),initial)
  assert.equal(await p.locator('[data-drill]:visible,[data-act=practiceBack]:visible,[data-act=practice]:visible').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'checks.json'),JSON.stringify({samples,errors},null,2)+'\n')
}
