// BUILD=dist/Abyss.html OUT=results/fold49 node tools/fold49.mjs
// Verify that the timed challenge is visible or held through chart and crew transitions.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/fold49')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],samples=[]
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(90000)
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
  const press=q=>p.locator(q+':visible').last().evaluate(b=>{
    if(b.disabled)throw Error('Disabled control: '+b.innerText)
    b.click()
  })
  const click=name=>press('[data-act='+name+']')
  const key=name=>p.keyboard.press(name)
  const state=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').textContent.slice(0,5),
    notes:document.querySelector('#notes').getAttribute('aria-label'),
    title:document.querySelector('#wakeTitle').textContent,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  async function capture(name,selectors){
    const clipped=await p.evaluate(selectors=>selectors.filter(q=>{
      const el=document.querySelector(q)
      if(!el)return true
      const r=el.getBoundingClientRect()
      return !r.width||!r.height||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
        el.scrollWidth>el.clientWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selectors)
    const sample={name,...await state(),clipped}
    samples.push(sample)
    await p.screenshot({path:resolve(out,name+'.png')})
    console.log(sample)
    assert.deepEqual(clipped,[],name+' controls obscured')
    assert.deepEqual(errors,[])
  }
  // Synthetic HUD stress case only. Restore the real warning before captures.
  async function warningClear(){
    const gap=await p.evaluate(()=>{
      const el=document.querySelector('#clearance')
      const {hidden,textContent}=el
      el.hidden=false
      el.textContent='Shoal in 00:45 · Rise to 20 m or shallower'
      const gap=el.getBoundingClientRect().top-document.querySelector('#wakeRun').getBoundingClientRect().bottom
      Object.assign(el,{hidden,textContent})
      return gap
    })
    assert.ok(gap>=0,'Timing controls overlap chart warning by '+(-gap)+'px')
  }
  const timing=['#wakeTitle','#notes','#beatMeter','#wakeBenefit','#echoTrack','[data-act=beat]']
  const folded=async()=>{
    assert.equal(await p.getAttribute('[data-act=fold]','aria-expanded'),'false')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'))
    assert.ok(await p.isVisible('#stage #wakeRun'))
  }
  async function held(deck,before){
    await p.waitForSelector('#damageSheet[data-ready=true]')
    assert.equal(await p.getAttribute('#damageSheet','data-deck'),deck)
    assert.ok(await p.isHidden('#damageSheet .sheetClock'))
    assert.match(await p.innerText('#damageSheet'),/challenge paused.*back to helm/i)
    await p.clock.fastForward(4000)
    await key('f')
    assert.equal(await p.getAttribute('#damageSheet','data-live'),'false')
    assert.deepEqual(await state(),before,'Crew inspection changed challenge or clock')
    await capture('held-'+deck,['#damageSheet > small','#panel [data-act=close]'])
  }

  await click('ocean')
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await click('loadout')
  await press('#wakePanel [data-card="1"]')
  await click('fire')
  for(let i=0;i<12&&!await p.isVisible('[data-act=beat].ready');i++)await p.clock.fastForward(1000)
  assert.ok(await p.isVisible('[data-act=beat].ready'))
  const before=await state()
  assert.equal(before.paused,false)
  assert.match(before.notes,/^0 of 3/)
  await key('o')
  await folded()
  await warningClear()
  await capture('folded',timing)
  await key('v')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(32)
  await warningClear()
  await capture('external',timing)
  await key('v')
  await folded()
  assert.deepEqual(await state(),before)
  await key('d')
  await held('main',before)
  await key('Shift+d')
  await held('support',before)
  await click('close')
  await folded()
  assert.deepEqual(await state(),before)
  assert.ok(await p.isVisible('[data-act=beat].ready'))
  await key('f')
  assert.match((await state()).notes,/^1 of 3/)
  await capture('accepted',timing)
  // A manually paused player must remain paused after inspecting the other deck.
  await key('Space')
  const frozen=await state()
  assert.ok(frozen.paused)
  await key('Shift+d')
  await p.waitForSelector('#damageSheet[data-ready=true][data-deck=support]')
  assert.ok(await p.isHidden('#damageSheet .sheetClock'))
  await p.clock.fastForward(4000)
  await click('close')
  assert.deepEqual(await state(),frozen)
  await key('Space')
  for(let i=0;i<36&&await p.isVisible('#wakeRun');i++)await p.clock.fastForward(1000)
  assert.ok(await p.isHidden('#wakeRun'))
  // The normal live clock must become available again once the challenge ends.
  await key('d')
  await p.waitForSelector('#damageSheet[data-ready=true] .sheetClock:enabled')
  const end=await state()
  await click('sheetClock')
  await p.clock.fastForward(1000)
  assert.equal(await p.getAttribute('#damageSheet','data-live'),'true')
  assert.notEqual((await state()).clock,end.clock)
  await capture('live-again',['#damageSheet .sheetClock'])
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'checks.json'),JSON.stringify({samples,errors},null,2)+'\n')
}
