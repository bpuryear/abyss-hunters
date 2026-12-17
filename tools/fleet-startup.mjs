// SOFTWARE=1 node tools/fleet-startup.mjs before.html [after.html]
// One page per build. Wall times include Playwright overhead. The first patrol
// warms up the common assets. Repeat a cycle to test reuse after switching classes.
// FLEET_CYCLE=parchim,koni,kondor,frosch,polnocny,piast selects the Baltic studies.
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {navalRegister} from '../naval-register.js'

const software=process.env.SOFTWARE==='1'
const viewport={width:1280,height:720}
const cycle=(process.env.FLEET_CYCLE??'rover,olna,algol,wichita,mars').split(',')
for(const id of cycle)assert.ok(navalRegister.some(v=>v.year===1987&&v.model===id),'Unknown 1987 model '+id)
const url='http://localhost/Abyss.html'
const builds=process.argv.slice(2)
assert.ok(builds.length,'Pass one or more offline HTML builds')
const elapsed=start=>Math.round(performance.now()-start)
const mib=n=>+(n/1048576).toFixed(2)

async function measure(file){
  const body=await readFile(file)
  const browser=await chromium.launch({
    executablePath:process.env.CHROME||'/usr/bin/chromium',
    headless:process.env.HEADED!=='1',
    args:software?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:
      ['--enable-gpu','--disable-software-rasterizer']
  })
  try{
    const page=await browser.newPage({viewport,offline:true})
    const session=await page.context().newCDPSession(page)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    // Freeze game time between inputs on slow software renderers only.
    if(software){
      const time=new Date('2026-01-01')
      await page.clock.install({time})
      await page.clock.pauseAt(new Date(+time+20000))
    }
    const start=performance.now()
    await page.goto(url)
    await page.locator('#newPatrol:visible').waitFor()
    const menuMs=elapsed(start)
    const patrols=[]
    let adapter
    const click=text=>page.getByText(text,{exact:true}).last().click()
    for(const id of ['sacramento',...cycle,...cycle]){
      const ship=navalRegister.find(row=>row.model===id)
      await page.click('#newPatrol')
      await page.click('[data-act=planner]')
      await page.click('[data-mission=drill]')
      await page.selectOption('#transitHull','transit-'+id)
      await page.click('#advancedPlan')
      await page.fill('#encounterNumber','5')
      await page.click('#advancedPlan')
      const launch=performance.now()
      await page.click('[data-act=launchPlan]')
      if(software)await page.clock.fastForward(100)
      await page.locator('#helm:visible').waitFor()
      const helmMs=elapsed(launch)
      const firstHelmMs=elapsed(start)
      await page.locator('[data-act=pause]:visible').click()
      await page.click('#stationsToggle')
      await click('Contacts')
      const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
      assert.ok((await row.innerText()).toLowerCase().includes(ship.name.toLowerCase()),id)
      await row.click()
      if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
      if(software)await page.clock.fastForward(1200)
      else await page.waitForTimeout(1200)
      assert.ok((await page.textContent('#watch')).includes('Length '+ship.length+' m'),id)
      const renderer=await page.locator('#sea:visible').evaluate(canvas=>{
        const gl=canvas.getContext('webgl2')
        const ext=gl?.getExtension('WEBGL_debug_renderer_info')
        return ext&&!gl.isContextLost()?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null
      })
      assert.ok(renderer,'No exposed WebGL 2 renderer')
      adapter??=renderer
      assert.equal(renderer,adapter)
      assert.equal(/swiftshader|llvmpipe|lavapipe|softpipe|software|basic render|virgl|vmware|warp\b/i.test(adapter),software,adapter)
      if(!software)assert.match(adapter,/nvidia|intel|radeon|apple (m|a)\d|adreno|mali|amd /i)
      await page.keyboard.press('Escape')
      await click('Leave')
      await click('Leave without saving')
      await page.locator('#newPatrol:visible').waitFor()
      if(software)await page.clock.fastForward(100)
      await session.send('HeapProfiler.collectGarbage')
      const {usedSize,backingStorageSize}=await session.send('Runtime.getHeapUsage')
      assert.deepEqual(errors,[])
      const sample={id,helmMs,heapMiB:mib(usedSize),backingMiB:mib(backingStorageSize)}
      if(!patrols.length)sample.navigationToHelmMs=firstHelmMs
      patrols.push(sample)
      console.error(file,patrols.length,id,helmMs,sample.heapMiB,sample.backingMiB)
    }
    const sorted=patrols.slice(1).map(p=>p.helmMs).sort((a,b)=>a-b)
    return {file,bytes:body.length,browser:browser.version(),adapter,menuMs,
      medianSwitchHelmMs:Math.round((sorted[cycle.length-1]+sorted[cycle.length])/2),patrols}
  }finally{await browser.close()}
}

const results=[]
for(const file of builds)results.push(await measure(file))
const [baseline,...candidates]=results
const comparisons=candidates.map(run=>{
  assert.equal(run.adapter,baseline.adapter)
  assert.equal(run.browser,baseline.browser)
  const delta=metric=>+(run.patrols.at(-1)[metric]-baseline.patrols.at(-1)[metric]).toFixed(2)
  return {
    file:run.file,
    menuDeltaMs:run.menuMs-baseline.menuMs,
    navigationToHelmDeltaMs:run.patrols[0].navigationToHelmMs-baseline.patrols[0].navigationToHelmMs,
    medianSwitchHelmDeltaMs:run.medianSwitchHelmMs-baseline.medianSwitchHelmMs,
    finalHeapDeltaMiB:delta('heapMiB'),finalBackingDeltaMiB:delta('backingMiB')
  }
})
console.log(JSON.stringify({viewport,software,results,comparisons},null,2))
