// Run at project root. BASELINE=1 BUILD=../Abyss-0.35.0.html OUT=/tmp/before36 captures the old paused chart.
// A marker can survive a reload while the helm silently loses its order.
// Check both the visible route controls and the requested heading, with no ticks.
// Run node tools/waypoint36.mjs on the new offline build and compare chart.png at 00:00.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1'
const out=resolve(process.env.OUT||'results/waypoint36')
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
  await p.goto(url)
  // Keep the same opening frame for both builds, regardless of GPU startup time.
  await action('single').waitFor()
  await action('single').evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await pausedChart('00:00')
  await p.mouse.move(12,12)
  await capture('chart')
  if(!baseline)await testPlot()
  async function testPlot(){
    const map=p.locator('#map')
    const waypoint=action('waypoint')
    const direct=action('direct')
    const heading=()=>p.inputValue('#heading')
    const lane=p.locator('#mainLane small')
    // Empty water on the 1280 × 720 starting chart, relative to the map canvas.
    const first={x:410,y:268},second={x:545,y:235},manual={x:523,y:342}
    async function checkPlot(){
      await pausedChart('00:00')
      assert.ok(await direct.isVisible(),'Direct should be available with W1 set')
      assert.match(await waypoint.innerText(),/Move W1/i)
      assert.match(await lane.innerText(),/W1/i)
      return heading()
    }
    async function checkClear(){
      await pausedChart('00:00')
      assert.ok(await waypoint.isVisible())
      assert.ok(await direct.isHidden(),'Direct should disappear when W1 clears')
      assert.doesNotMatch(await lane.innerText(),/W1/i)
    }
    async function plot(position){
      await waypoint.click()
      await map.click({position})
      await p.mouse.move(12,12)
      return checkPlot()
    }
    await checkClear()
    const initial=await heading()
    const original=await plot(first)
    assert.notEqual(original,initial)
    await capture('plotted')
    await click('menu')
    await click('saveBattle')
    await p.waitForFunction(()=>document.querySelector('#panel h2')?.innerText==='Battle saved')
    await p.reload()
    await click('continueBattle')
    assert.equal(await checkPlot(),original,'Saved W1 heading changed')
    await capture('restored')

    await waypoint.click()
    await p.keyboard.press('Escape')
    assert.ok(await p.isHidden('#panel'),'Escape opened the pause menu')
    assert.equal(await checkPlot(),original,'Canceling a move changed W1')
    const moved=await plot(second)
    assert.notEqual(moved,original,'Moving W1 did not change the heading')
    await capture('moved')
    await direct.click()
    await checkClear()
    await capture('direct')
    assert.equal(await plot(first),original)
    await map.click({position:manual})
    assert.equal(await heading(),original)
    await click('confirmHeading')
    await checkClear()
    assert.notEqual(await heading(),original,'Manual chart order did not steer')
    await capture('manual')
    console.log({initial,original,moved,manual:await heading()})
    await plot({x:491,y:286})
    assert.match(await p.innerText('#plotNotice'),/Turn passes .* m from W1/)
    await capture('wide')
    await plot({x:491,y:260})
    await capture('near')
    await click('nextEvent')
    await p.waitForSelector('[data-act=pause].active')
    assert.match(await p.innerText('#hint'),/W1 reached/)
    assert.ok(await direct.isHidden())
    assert.match(await action('course').innerText(),/Release helm/)
    await capture('handoff')
    console.log('Handoff',await clock(),await p.innerText('#hint'))
  }
  assert.deepEqual(errors,[])
  console.log(baseline?'Baseline chart captured':'Waypoint controls passed',build,out)
}finally{await browser.close()}
