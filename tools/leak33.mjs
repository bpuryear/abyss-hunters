// From the project root. BUILD=../Abyss-0.32.0.html OUT=/tmp/base33 node tools/leak33.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/leak33')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const screen=name=>p.screenshot({path:resolve(out,name+'.png')})
  const start=async name=>{
    // Use the normal buttons in one browser task to avoid startup timing drift.
    await action(name).evaluate(button=>{
      button.click()
      document.querySelector('[data-act=pause]').click()
    })
    await p.waitForSelector('#sea:visible')
    await p.waitForSelector('[data-act=pause].active')
    assert.equal(await clock(),'00:00')
    await click('chart')
  }
  const advance=async target=>{
    for(let i=0;i<8&&await clock()<target;i++){
      await click('nextEvent')
      await p.waitForSelector('[data-act=pause].active')
    }
    assert.equal(await clock(),target)
    console.log(target,await p.innerText('#faults'),await p.innerText('#bilge'))
  }
  const capture=async name=>{
    const time=await clock()
    await click('external')
    await p.waitForSelector('#sea:visible')
    await click('photo')
    await p.selectOption('#orbit','beam')
    assert.match(await p.innerText('#subject'),/sable/i)
    const pending=p.waitForEvent('download')
    await click('capture')
    const path=resolve(out,name+'.png')
    await (await pending).saveAs(path)
    const png=await readFile(path)
    assert.equal(png.readUInt32BE(16),1280)
    assert.equal(png.readUInt32BE(20),720)
    await click('leavePhoto')
    assert.equal(await clock(),time)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    await screen(name+'-hud')
    await click('chart')
  }
  await start('single')
  // Let the transient flash clear. Event pauses keep the clock matched across builds.
  await advance('01:33')
  assert.match(await p.innerText('#faults'),/slow turns/i)
  await capture('one')
  if(process.env.RESUME){
    await click('menu')
    await click('saveBattle')
    await p.waitForFunction(()=>document.querySelector('#panel h2').innerText==='Battle saved')
    await p.reload()
    await click('continueBattle')
    assert.equal(await clock(),'01:33')
    assert.match(await p.innerText('#faults'),/slow turns/i)
    await capture('restored')
    assert.deepEqual(errors,[])
    console.log('Resumed paused at 01:33 with a live stream. Compare one.png and restored.png.')
  }else{
    await advance('03:07')
    assert.match(await p.innerText('#faults'),/slow turns.*depth locked/i)
    await capture('two')

    await click('menu')
    await click('restart')
    await start('replay')
    await advance('01:15')
    await click('patch')
    assert.match(await p.innerText('#crewTask'),/30s/)
    await advance('01:45')
    await screen('patched-chart')
    await capture('patched')
    // Resume from the chart and switch to the live exterior. After 10 seconds
    // the short-lived trail from the closed leak should have dispersed.
    await p.click('[data-rate="1"]')
    await click('pause')
    await click('external')
    await p.waitForSelector('#sea:visible')
    await p.waitForFunction(()=>document.querySelector('#clock').innerText.slice(0,5)>='01:55')
    await click('pause')
    await p.waitForSelector('[data-act=pause].active')
    console.log('After patch',await clock(),await p.innerText('#watch'))
    assert.match(await p.textContent('#faults'),/All clear/i)
    await screen('clear')
    assert.deepEqual(errors,[])
    console.log('Matched leak views and live patch recovery passed',build,out)
  }
}finally{await browser.close()}
