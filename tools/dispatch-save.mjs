// BUILD=/tmp/dispatch-old.html OUT=/tmp/ds-before node tools/dispatch-save.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {dispatchDrill,encodeBattle,decodeBattle} from '../single-check.js'
import {exerciseResult} from '../dispatch-desk.js'
import {step} from '../sim.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/dispatch-save'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Manual save and reload in Chromium at 01:30. Advance a decoded copy of the stored journal to 03:00 in Node.',
  runs:[],errors:[]}

async function check(seed,action){
  const at=90,{state,inputs}=dispatchDrill(seed,at,action)
  const expected=encodeBattle(state,inputs)
  const viewport=seed===45?{width:960,height:600}:{width:1280,height:720}
  const scale=seed===45?120:100
  const run={seed,action,viewport,scale,expected,estimate:exerciseResult(seed,at,action)}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const act=id=>p.click('[data-act='+id+']:visible')
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  const shot=stage=>p.screenshot({path:out+'/'+seed+'-'+action+'-'+stage+'.jpg',quality:78})
  async function chart(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.mouse.move(1,1)
    const info=run[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        helm:q('#helm').innerText,task:q('#patrolTaskNow').innerText}
    })
    await shot(stage)
    assert.equal(info.time,'01:30')
    assert.ok(info.paused)
    assert.deepEqual(info.orders,[Math.round(state.targetHeading),state.targetSpeed,state.targetDepth])
  }
  await p.goto(url)
  if(baseline&&!await p.isVisible('#training'))await p.click('#newPatrol')
  await p.click('#training')
  await act('dispatchDrill')
  await p.click('[data-seed="'+seed+'"]')
  assert.equal(await p.inputValue('#dispatchAt'),'90')
  const row=p.locator('[data-course='+action+']')
  if(baseline)await row.click()
  else{
    assert.ok(await p.isDisabled('#dispatchStart'))
    await row.click()
    assert.equal(await row.getAttribute('aria-pressed'),'true')
    const {gap,hull,kits}=run.estimate
    assert.equal(await row.locator('.gap').innerText(),gap.toLocaleString('en-US')+' m')
    assert.equal(await row.locator('.hull').innerText(),hull+'%')
    assert.equal(await row.locator('.kits').innerText(),String(kits))
    run.preview=await p.innerText('#dispatchPreview')
    assert.match(run.preview,/01:30/)
    await p.waitForSelector('#dispatchStart:visible')
    run.choice=await row.innerText()
    run.start=await p.innerText('#dispatchStart')
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await shot('choice')
    assert.deepEqual(await slots(),[null,null])
    await p.click('#dispatchStart')
  }
  await chart('launch')
  assert.deepEqual(await slots(),[null,null])
  await p.keyboard.press('Escape')
  await act('saveLoad')
  await act('saveBattle')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  const [raw,backup]=await slots()
  run.saved=raw
  assert.equal(raw,expected)
  assert.equal(backup,null)
  await p.reload()
  if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
  await act('continueBattle')
  await chart('restored')
  assert.deepEqual(run.restored.orders,run.launch.orders)
  assert.deepEqual(run.restored.helm,run.launch.helm)
  assert.deepEqual(await slots(),[expected,null])
  const {state:s}=decodeBattle(raw)
  assert.deepEqual(s,state)
  while(!s.result&&s.time<180)step(s)
  assert.equal(s.time,180)
  const d=s.battle.duty
  run.replay={gap:Math.ceil(Math.hypot(s.x-d.x,s.y-d.y)),kits:s.repairs,hull:Math.floor(s.hull)}
  assert.deepEqual(run.replay,run.estimate)
  run.secured=!!s.battle.secured
  assert.equal(run.secured,seed===45?run.replay.gap<=900:run.replay.gap>900)
  if(!baseline)assert.ok(run.preview.includes((run.secured?'Pass':'Miss')+' at 03:00'))
  console.log(seed,action,run.restored.time,run.replay,run.secured)
  await p.close()
}
try{
  for(const seed of [45,60])for(const action of ['keep','stop','repair'])await check(seed,action)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
