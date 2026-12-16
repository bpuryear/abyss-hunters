// OUT=results/custom-launches node tools/custom-launches.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const out=process.env.OUT||'results/custom-launches'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})

try{
  const modes={battle:'ocean199-2',long:'ocean207-2',kelda:'kelda155',watch:'ocean112',drill:'offshore'}
  for(const mission of ['battle','long','kelda','watch','crossing','sealed','relief','recall','berth','queue','slot','exchange','drill']){
    const page=await browser.newPage({viewport:{width:960,height:600}})
    page.on('pageerror',e=>report.errors.push(e.message))
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await page.goto(url)
    await page.click('#newPatrol')
    await page.click('[data-act=planner]')
    await page.click('[data-mission='+mission+']')
    const run={mission,exit:await page.textContent('#planExit'),brief:await page.innerText('#missionBrief')}
    report.runs.push(run)
    const limit=mission==='long'?7200:mission==='drill'?330:1320
    assert.ok(run.brief.includes(limit===7200?'2 h':limit===330?'05:30':'22 min'))
    const paused=!['battle','long','kelda','crossing','drill'].includes(mission)
    assert.ok(run.brief.includes(paused?'Paused chart':'Live exterior'))
    assert.equal(await page.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    const start=page.locator('[data-act=launchPlan]')
    await start.press('Enter')
    await page.waitForSelector(paused?'#game:not(.exterior) #map:visible':'#game.exterior #sea:visible')
    run.paused=await page.isVisible('[data-act=pause].active')
    assert.equal(run.paused,paused)
    if(!paused)await page.keyboard.press('Space')
    await page.keyboard.press('Escape')
    if(await page.isVisible('#panel [data-act=saveLoad]'))await page.click('#panel [data-act=saveLoad]')
    await page.click('#panel [data-act=saveBattle]')
    await page.waitForFunction(()=>localStorage.getItem('abyss.single.1')!==null)
    const raw=await page.evaluate(()=>localStorage.getItem('abyss.single.1'))
    const {state,inputs}=decodeBattle(raw)
    run.packet=JSON.parse(raw)
    run.limit=state.deadline
    assert.equal(run.limit,limit)
    assert.equal(inputs[0][1],modes[mission]??mission)
    assert.equal(state.goal.name,run.exit)
    assert.equal(state.battle.guided,['slot','exchange'].includes(mission))
    assert.ok(run.brief.includes(state.targetSpeed+' kn'))
    console.log(mission,run.packet[3],run.limit,run.paused)
    await page.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
