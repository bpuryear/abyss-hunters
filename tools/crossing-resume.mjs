// SEED=4 BUILD=dist/Abyss.html OUT=results/crossing-resume node tools/crossing-resume.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

// Scenario 4 uses the first crossing row and scenario 5 the second.
const scenario=Number(process.env.SEED||4)
assert.ok(scenario===4||scenario===5,'SEED must be 4 or 5')
const unit=scenario===4?'P5':'P6'
const viewport={width:1440,height:900},url='http://localhost/play',key='abyss.single.1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),out=process.env.OUT||'results/crossing-resume'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}

async function play(model){
  const transit=model==='scheduled'?'':'transit-'+model
  const ship=vesselFor({region:2,transit},unit)
  const run={model,scenario,unit,steps:[]}
  report.runs.push(run)
  const p=await browser.newPage({viewport,offline:true})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const enter=selector=>p.locator(selector+':visible').press('Enter')
  const save=()=>p.evaluate(k=>localStorage.getItem(k),key)
  async function sample(stage){
    await tick(100)
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        outside:q('#game').classList.contains('exterior'),mode:q('#watch').dataset.mode,
        label:q('#watch span').textContent,status:q('#watch strong').textContent,
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
        focus:document.activeElement.id||document.activeElement.dataset.act}
    })
    run.steps.push({stage,...state})
    console.log(model,stage,state.clock,state.mode,state.label,state.status)
    await p.screenshot({path:out+'/'+model+'-'+stage+'.jpg',quality:88})
    assert.ok(state.paused)
    assert.equal(await save(),run.journal??null)
    return state
  }
  async function observe(stage){
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await enter('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const row=p.locator('#unitList [data-unit='+unit+']')
    run[stage+'Row']=await row.innerText()
    console.log(run[stage+'Row'])
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
    const s=await sample(stage)
    assert.equal(s.mode,'observer')
    assert.ok(run[stage+'Row'].includes(ship.name))
    assert.ok(s.label.includes(ship.name)||(!transit&&s.label.includes('Transit')))
    assert.ok(s.status.includes('Length '+ship.length+' m'))
    return s
  }
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  await enter('#newPatrol')
  await enter('[data-act=planner]')
  await enter('[data-mission=drill]')
  assert.equal(await p.inputValue('#transitHull'),'')
  if(transit)await p.selectOption('#transitHull',transit)
  run.choice=await p.innerText('#transitHull option:checked')
  await enter('#advancedPlan')
  await p.fill('#encounterNumber',String(run.scenario))
  await enter('#advancedPlan')
  await enter('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  const start=await observe('start')
  await press('Space')
  await tick(1000)
  await tick(1000)
  await press('Space')
  const before=await sample('before')
  assert.equal(start.clock,'00:00')
  assert.equal(before.clock,'00:02')
  await press('Escape')
  for(const action of ['saveLoad','saveBattle'])await enter('#panel [data-act='+action+']')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  run.journal=await save()
  const [,savedScenario,time,inputs]=JSON.parse(run.journal)
  assert.equal(savedScenario,scenario)
  assert.equal(time,2)
  assert.equal(inputs[0][1],transit||'offshore')
  await p.reload()
  await tick(100)
  if(await p.isVisible('#chooseSave'))await enter('#chooseSave')
  await enter('[data-act=continueBattle]')
  await p.waitForSelector('#game.patrolShell #map:visible')
  const chart=await sample('reload')
  assert.equal(chart.clock,before.clock)
  assert.deepEqual(chart.orders,before.orders)
  const restored=await observe('restored')
  for(const field of ['clock','orders','label','status'])assert.deepEqual(restored[field],before[field])
  await press('Home')
  const home=await sample('home')
  assert.equal(home.mode,'own')
  assert.match(home.label,/Sable/)
  assert.equal(home.clock,before.clock)
  assert.deepEqual(home.orders,before.orders)
  await enter('#speedEdit')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'speed')
  await press('ArrowRight')
  assert.equal(+await p.inputValue('#speed'),home.orders[1]+1)
  await press('ArrowLeft')
  await press('Escape')
  await press('v')
  const returned=await sample('chart')
  assert.equal(returned.outside,false)
  assert.equal(returned.clock,before.clock)
  assert.deepEqual(returned.orders,before.orders)
  await p.close()
}
try{
  for(const model of ['scheduled','losangeles'])await play(model)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
