// BUILD=dist/Abyss.html node tools/practice-repeat50.mjs
// Optionally set PRIOR to an older HTML build for the save step.
// RELOAD=1 saves and reopens the encounter before rehearsing.
// Compare both seconds of each displayed rhythm window without reading the seed.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const prior=process.env.PRIOR&&resolve(process.env.PRIOR)
let pageBuild=prior||build
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(30000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:pageBuild,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const press=q=>p.locator(q+':visible').last().evaluate(button=>{
    if(button.disabled)throw Error('Disabled control '+button.innerText)
    button.click()
  })
  const click=name=>press('[data-act='+name+']')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const stock=()=>p.locator('#wakePanel [data-card]').evaluateAll(cards=>cards.map(b=>
    [b.textContent,b.disabled,b.getAttribute('aria-pressed')]))
  const outside=()=>p.evaluate(()=>{
    const text=q=>document.querySelector(q).textContent
    return {clock:text('#clock'),loadout:text('[data-act=loadout]'),last:text('[data-act=watchEvent]'),
      helm:text('#helm'),hull:text('#hullState'),contacts:text('#unitList'),log:text('#history'),
      rate:document.querySelector('[data-rate].active').dataset.rate,storage:{...localStorage}}
  })

  await click('ocean')
  await click('pause')
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await click('loadout')
  await press('#wakePanel [data-card="1"]')
  await click('pause')
  assert.equal(await paused(),false)
  await click('fire')
  const duration=Number((await p.innerText('#wakeTitle')).match(/Echo.*?(\d+)s/i)?.[1])
  assert.ok(duration>=18&&duration<=36)
  // Leave the live score at zero so practice cannot silently replace it.
  const live=[]
  for(let t=1;t<=duration;t++){
    await p.clock.fastForward(1000)
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'))
    if(await p.isVisible('[data-act=beat].ready'))live.push(t)
  }
  assert.ok(await p.isHidden('#wakeRun'))
  assert.equal(live.length,6)
  for(const i of [0,2,4])assert.equal(live[i+1],live[i]+1)
  if(!await paused())await click('pause')
  assert.ok(await paused())
  const reload=!!prior||process.env.RELOAD==='1'
  let originalCards
  if(reload){
    await click('loadout')
    originalCards=await stock()
    await click('close')
    await click('menu')
    await click('saveBattle')
    // The lock callback runs asynchronously while the game clock is frozen.
    const result=p.locator('#panel[open] h2').filter({hasText:/^Battle (?:not )?saved$/i})
    await result.waitFor({state:'visible'})
    assert.equal(await result.innerText(),'Battle saved')
    const saved=await outside()
    assert.ok(saved.storage['abyss.single.1'])
    pageBuild=build
    await p.reload()
    await click('continueBattle')
    assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
    const loaded=await outside()
    for(const key of Object.keys(saved))assert.deepEqual(loaded[key],saved[key],'Reload changed '+key)
  }
  const before=await outside()
  assert.match(before.last,/0\s*\/\s*3/)
  await click('loadout')
  const cards=await stock()
  assert.equal(cards.length,3)
  if(reload)assert.deepEqual(cards,originalCards)
  await click('practice')
  await p.waitForSelector('#practice:visible')
  await p.clock.fastForward(2000)
  assert.deepEqual(await outside(),before)
  await press('#practice [data-drill=start]')
  // Sample inside each second rather than exactly on animation boundaries.
  await p.clock.fastForward(150)
  const repeated=[]
  for(let t=1;t<=duration;t++){
    await p.clock.fastForward(1000)
    assert.equal(await p.isVisible('#practice [data-drill=retry]'),t===duration,'Unexpected completion at sample '+t)
    if(await p.isVisible('#practice [data-drill=hit].ready')){
      repeated.push(t)
      if(live.indexOf(t)%2===1)await press('#practice [data-drill=hit]')
    }
    assert.equal(await p.textContent('#clock'),before.clock)
  }
  assert.deepEqual(repeated,live,'Practice must repeat all three original timing windows')
  const score=await p.innerText('#practiceScore')
  assert.match(score,/3\s*\/\s*3/)
  await click('practiceBack')
  assert.deepEqual(await stock(),cards)
  await click('close')
  await p.clock.fastForward(3000)
  assert.ok(await paused()&&await p.isHidden('#panel')&&await p.isVisible('#map'))
  assert.deepEqual(await outside(),before,'Practice changed the paused encounter')
  assert.deepEqual(errors,[])
  console.log('PASS',{build,prior,reload,live,repeated,score,clock:before.clock,last:before.last})
}finally{
  await browser.close()
}
