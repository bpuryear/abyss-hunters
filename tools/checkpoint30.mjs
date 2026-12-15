// Run at project root. BASELINE=1 BUILD=../Abyss-0.29.0.html OUT=/tmp/before30 captures the old title and menu.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1'
const out=resolve(process.env.OUT||'results/checkpoint30')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:resolve(out,name+'.png')})
  }
  const pausedChart=async target=>{
    await p.waitForSelector('[data-act=pause].active')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Expected chart')
    assert.equal(await clock(),target)
  }
  const advance=async target=>{
    for(let i=0;i<8&&await clock()<target;i++){
      const before=await clock()
      await click('nextEvent')
      await p.waitForSelector('[data-act=pause].active')
      assert.ok(await clock()>before,'Next event stalled')
    }
    await pausedChart(target)
  }
  const sheet=p.locator('#damageSheet')
  const quarters=sheet.locator('[data-room="1"]')
  const relief=sheet.locator('[data-support="1"]')
  const openSupport=async()=>{
    await p.keyboard.press('d')
    await p.waitForSelector('#damageSheet[data-ready=true]')
    await sheet.locator('button[data-deck=support]').click()
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    assert.match(await quarters.innerText(),/Quarters/i)
  }
  const inspect=async done=>{
    assert.equal(await relief.getAttribute('aria-pressed'),String(!done))
    assert.match(await quarters.innerText(),done?/Helm leaking · 0% water · Done/i:/Assigned/i)
    assert.match(await sheet.innerText(),done?/45s left/i:/60s left/i)
    assert.ok(await relief.isDisabled())
    assert.match(await sheet.innerText(),/2 kits left/i)
    console.log(await clock(),(await quarters.innerText()).replaceAll('\n',' '))
  }
  const saveAndReload=async(target,done)=>{
    await click('saveBattle')
    if(await action('replaceBattle').isVisible())await click('replaceBattle')
    const panel=p.locator('#panel')
    const result=panel.locator('h2').filter({hasText:/^Battle (?:not )?saved$/i})
    await result.waitFor({state:'visible'})
    assert.equal(await result.innerText(),'Battle saved')
    console.log(await panel.innerText())
    await p.reload()
    await action('continueBattle').waitFor()
    await capture(done?'title-complete':'title')
    await click('continueBattle')
    await pausedChart(target)
    if(await action('supportDeck').isVisible()){
      const status=await action('supportDeck').innerText()
      assert.match(status,done?/Done · Crew 45s left/:/15s left · Crew 60s/)
      console.log('Restored header',status)
    }
    await openSupport()
    await inspect(done)
    await capture(done?'damage-complete':'damage')
    await click('close')
    await pausedChart(target)
  }

  await p.goto(url)
  await action('single').waitFor()
  await capture(baseline?'title':'fresh')
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await advance('01:15')
  await openSupport()
  await relief.click()
  await inspect(false)
  await click('close')
  await pausedChart('01:15')
  await click('menu')
  await capture('menu')
  if(!baseline){
    await saveAndReload('01:15',false)
    await advance('01:30')
    await openSupport()
    await inspect(true)
    await click('close')
    await pausedChart('01:30')
    await click('menu')
    await saveAndReload('01:30',true)

    // Damage only the newest checkpoint in this browser's isolated test origin.
    assert.ok(await p.evaluate(()=>{
      const key='abyss.single.1'
      if(!localStorage.getItem(key))return false
      localStorage.setItem(key,'{broken')
      return true
    }),'Missing primary Single battle checkpoint')
    await p.reload()
    await action('continueBattle').waitFor()
    await capture('title-recovered')
    await click('continueBattle')
    if(await action('close').isVisible())await click('close')
    await pausedChart('01:15')
    await openSupport()
    await inspect(false)
    console.log('Recovered 01:15 from backup after corrupting the 01:30 checkpoint')
  }
  assert.deepEqual(errors,[])
  console.log(baseline?'Baseline title and menu captured':'Queued and completed Quarters persisted across two reloads',out)
}finally{await browser.close()}
