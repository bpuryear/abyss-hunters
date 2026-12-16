// BUILD=/tmp/pt-old.html OUT=/tmp/pt-save-old node tools/pilot-save.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {pilotDrill,encodeBattle,decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/pilot-save'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Pointer launch, save and resume at 10:43. Compare the full manual journal with pilotDrill.',
  runs:[],errors:[]}

async function check(seed,action,viewport,scale){
  const {state,inputs}=pilotDrill(seed)
  const expected=encodeBattle(state,inputs)
  const run={seed,action,viewport,scale,expected}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const act=id=>p.click('[data-act='+id+']:visible')
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  const shot=stage=>p.screenshot({path:out+'/'+viewport.width+'-'+action+'-'+stage+'.jpg',quality:78})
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
    assert.equal(info.time,'10:43')
    assert.ok(info.paused)
    assert.deepEqual(info.orders,[Math.round(state.targetHeading),state.targetSpeed,state.targetDepth])
  }
  await p.goto(url)
  if(baseline&&!await p.isVisible('#training'))await p.click('#newPatrol')
  await p.click('#training')
  await act('dispatchDrill')
  await act('pilotDesk')
  await p.waitForSelector('#pilotDesk:visible')
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  const choice=p.locator('#pilotDesk [data-act='+action+']')
  run.label=await choice.innerText()
  const watch=action==='pilotFirst'?'Watch A':'Watch B'
  assert.ok(run.label.includes(watch))
  if(baseline)assert.ok(run.label.includes(String(seed)))
  else{
    const heading=String(Math.round(state.targetHeading)).padStart(3,'0')
    assert.ok(run.label.includes('Heading '+heading+'°'))
    assert.ok(await p.isDisabled('#pilotStart'))
  }
  await shot('setup')
  await choice.click()
  if(!baseline){
    assert.ok(await p.isVisible('#pilotDesk'))
    assert.equal(await choice.getAttribute('aria-pressed'),'true')
    run.preview=await p.innerText('#pilotPreview')
    assert.ok(run.preview.includes(watch+' · Auto helm · 16 kn · 38 m'))
    await shot('selected')
    assert.deepEqual(await slots(),[null,null])
    await p.click('#pilotStart')
  }
  await chart('launch')
  assert.deepEqual(await slots(),[null,null])
  await p.click('#stationsToggle')
  await act('menu')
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
  run.transfer=s.battle.transfer
  assert.equal(run.transfer.time,643)
  assert.match(run.transfer.message,/Pilot moved · East 210 s · West 12 s/)
  console.log(viewport.width,seed,run.restored.time,run.transfer.message)
  await p.close()
}
try{
  for(const [width,height,scale] of [[960,600,120],[1280,720,100]]){
    await check(512345145,'pilotFirst',{width,height},scale)
    await check(512345241,'pilotSecond',{width,height},scale)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
