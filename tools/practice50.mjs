// BUILD=dist/Abyss.html OUT=results/practice50 node tools/practice50.mjs
// Exercise practice in the packaged game, with a real save in a fresh browser context.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/practice50')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const samples=[],errors=[],checks={}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))

  // Use pointer input without waiting for animation frames on the frozen clock.
  async function press(selector){
    const button=p.locator(selector+':visible').last()
    await button.waitFor()
    assert.ok(await button.isEnabled(),selector+' disabled')
    const {x,y}=await button.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
      if(!el.contains(document.elementFromPoint(x,y)))throw Error('Covered control '+el.outerHTML)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  const act=name=>press('[data-act='+name+']')
  const drill=name=>press('#practice [data-drill='+name+']')
  const advance=ms=>p.clock.fastForward(ms)
  const ready=()=>p.isVisible('#practice [data-drill=hit].ready')
  const secondMarker=()=>p.locator('#practice .sweep:nth-child(2) .tape u').evaluate(marker=>{
    const tape=marker.parentElement,r=marker.getBoundingClientRect()
    return (r.left+r.width/2-tape.getBoundingClientRect().left)/tape.clientWidth
  })
  async function score(n){
    assert.ok(await p.isVisible('#practiceScore'))
    assert.match(await p.innerText('#practiceScore'),new RegExp('\\b'+n+'/3\\b'))
  }
  const saved=()=>p.evaluate(()=>['abyss.single.1','abyss.single.1.backup'].map(k=>localStorage.getItem(k)))
  const supplies=()=>p.locator('#wakePanel [data-card]').evaluateAll(cards=>
    cards.map(b=>({text:b.innerText,selected:b.getAttribute('aria-pressed'),disabled:b.disabled})))
  const battle=()=>p.evaluate(()=>{
    const el=q=>document.querySelector(q)
    return {clock:el('#clock').textContent,paused:el('[data-act=pause]').classList.contains('active'),
      chart:el('#sea').hidden,ammo:el('[data-act=loadout]').textContent,kits:el('[data-act=repair]').textContent}
  })
  async function save(replace){
    await act('menu')
    await act('saveBattle')
    if(replace)await act('replaceBattle')
    // The lock callback runs asynchronously while the game clock is frozen.
    const result=p.locator('#panel[open] h2').filter({hasText:/^Battle (?:not )?saved$/i})
    await result.waitFor({state:'visible'})
    assert.equal(await result.innerText(),'Battle saved')
    await act('close')
  }

  await act('ocean')
  await act('pause')
  await p.waitForSelector('#sea:visible')
  await act('chart')
  await save(false)
  const slot=await saved()
  assert.ok(slot[0])
  checks.before=await battle()
  assert.ok(checks.before.paused&&checks.before.chart)
  await act('loadout')
  checks.stock=await supplies()
  assert.equal(checks.stock.length,3)

  async function capture(name){
    const sample=await p.evaluate(name=>{
      const panel=document.querySelector('#panel')
      const covered=[...panel.querySelectorAll('[data-drill],#practiceScore,[data-act=practiceBack]')]
        .filter(el=>{
          const r=el.getBoundingClientRect()
          return r.width&&r.height&&(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
            el.scrollWidth>el.clientWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        }).map(el=>el.dataset.drill||el.dataset.act||el.id)
      return {name,text:panel.innerText,covered}
    },name)
    samples.push(sample)
    await p.screenshot({path:resolve(out,name+'.png')})
    console.log(sample)
    assert.deepEqual(sample.covered,[],name+' controls clipped or covered')
    assert.deepEqual(await battle(),checks.before,name+' changed the paused chart')
    assert.deepEqual(await saved(),slot,name+' changed the save')
    assert.deepEqual(errors,[])
  }
  await capture('loadout')
  await act('practice')
  await p.waitForSelector('#practice:visible')
  await capture('intro')
  await drill('start')
  await p.keyboard.press('f')
  await score(0)
  // Default windows open at 1, 8 and 15 seconds. Skip the middle one.
  await advance(2000)
  assert.ok(await ready())
  await capture('ready')
  await p.keyboard.press('f')
  await score(1)
  await p.keyboard.press('f')
  await score(1)
  await advance(7000)
  assert.ok(await ready())
  await advance(2000)
  assert.ok(!await ready())
  await p.keyboard.press('f')
  await score(1)
  await capture('expired')
  const late=checks.expiredMarker=await secondMarker()
  assert.ok(Math.abs(late-5/6)<.01,'Late marker should show the tap five seconds into sweep two')
  await advance(5000)
  assert.ok(await ready())
  await drill('hit')
  await score(2)
  await advance(2250)
  await score(2)
  await capture('result')
  checks.resultMarker=await secondMarker()
  assert.ok(Math.abs(checks.resultMarker-late)<.001,'Late marker moved after sweep two')

  await drill('retry')
  await score(0)
  await drill('half')
  await advance(1500)
  assert.ok(!await ready(),'Half speed opened the first band too soon')
  await advance(2500)
  assert.ok(await ready())
  await capture('half')
  assert.equal(await p.innerText('#practice [data-drill=half]'),'Half speed on')
  assert.match(await p.innerText('#patternName'),/\b12 s per sweep\b/)
  await drill('hit')
  await score(1)
  for(const n of [2,3]){
    await advance(14000)
    assert.ok(await ready(),'Expected half-speed band '+n)
    await p.keyboard.press('f')
    await score(n)
  }
  await advance(4500)
  await score(3)
  await capture('perfect')
  await drill('new')
  await score(0)
  await advance(500)
  await capture('new')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#wakePanel:visible')
  assert.ok(await p.isHidden('#practice'))
  assert.deepEqual(await supplies(),checks.stock)
  await capture('returned')
  await act('close')
  await advance(40000)
  checks.after=await battle()
  assert.deepEqual(checks.after,checks.before)
  assert.deepEqual(await saved(),slot)
  // Re-encoding checks live replay inputs too, even when no autosave occurred.
  await save(true)
  assert.deepEqual(await saved(),slot,'Practice leaked into the battle replay')
  checks.identicalSave=true
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,samples,errors},null,2)+'\n')
}
