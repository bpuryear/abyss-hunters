// BUILD=/tmp/crossing-one.html OUT=results/crossing-retry node tools/crossing-retry.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {convoyAtOuter} from '../traffic.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/crossing-retry'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Resume a West crossing paused with Bergen in the circle. Save manual helm, reload, resume Auto, compare twice, switch to East, save and reload.',
  limit:'Both crossings are before assignment credit. Neither has an active hold to reset.',
  runs:[],errors:[]}

// Both journals use the original departure only. No staged coordinates or orders.
async function check(width,height,scale,raw){
  const {state,inputs}=decodeBattle(raw)
  const time=state.time,stamp=clock(time),viewport={width,height}
  assert.deepEqual(inputs,[[0,'crossing',1]])
  assert.equal(convoyAtOuter(state).name,'Bergen')
  assert.ok(!state.battle.secured&&state.battle.guided)
  assert.equal(state.battle.plan.seconds,0)
  const run={viewport,scale,raw,stamp,stages:{},saves:[]}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  const action=id=>p.locator('[data-act='+id+']:visible')
  const desk=p.locator('#patrolDesk[data-page=Orders]:visible')
  const guide=desk.locator('[data-act=guide]')
  const press=k=>p.keyboard.press(k)
  async function capture(stage){
    const s=run.stages[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        task:q('#patrolTaskNow').innerText,desk:q('#patrolDesk:not([hidden])')?.innerText,
        panel:q('#panel[open]')?.innerText,helm:q('#helm').innerText,
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value)}
    })
    await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:82})
    assert.equal(s.clock,stamp)
    assert.ok(s.paused)
    return s
  }
  async function orders(){
    if(!await desk.isVisible())await p.locator('#patrolTaskNow').click()
    await desk.waitFor()
    const overflow=await desk.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
    assert.deepEqual(overflow,[0,0],stamp+' route reports should fit')
  }
  async function resume(){
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await action('continueBattle').click()
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await orders()
  }
  async function saveReload(expected,exit,guided){
    const [previous]=await slots()
    if(await desk.isVisible())await press('Escape')
    await press('Escape')
    for(const id of ['saveLoad','saveBattle','replaceBattle'])await action(id).click()
    await p.getByText('Battle saved',{exact:true}).waitFor()
    const [saved,backup]=await slots()
    assert.equal(backup,previous)
    const replay=decodeBattle(saved)
    assert.deepEqual(replay.inputs,expected)
    assert.equal(replay.state.time,time)
    assert.equal(replay.state.goal.name,exit)
    assert.equal(replay.state.battle.guided,guided)
    assert.equal(convoyAtOuter(replay.state).name,'Bergen')
    assert.equal(JSON.parse(saved)[0],JSON.parse(raw)[0])
    run.saves.push({saved,backup})
    await p.reload()
    await resume()
    assert.deepEqual(await slots(),[saved,backup])
  }
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await resume()
  const west=await capture('west')
  assert.match(west.desk,/Selected.*West exit.*Bergen/)
  assert.match(await guide.innerText(),/manual helm/i)
  await guide.click()
  await orders()
  const manual=await capture('manual')
  assert.match(manual.helm,/Manual helm/i)
  assert.deepEqual(manual.orders,west.orders)
  assert.deepEqual(await slots(),[raw,null])
  const first=[...inputs,[time,'guide',null]]
  await saveReload(first,'West exit',false)
  const restored=await capture('manual-restored')
  assert.match(restored.helm,/Manual helm/i)
  assert.deepEqual(restored.orders,manual.orders)
  await guide.click()
  await orders()
  assert.match(await guide.innerText(),/manual helm/i)
  const compare=desk.locator('[data-act=changeLane]')
  await compare.click()
  const preview=await capture('compare')
  assert.match(preview.panel,/Bergen/)
  assert.match(await action('confirmPassage').innerText(),/East exit/)
  await press('Escape')
  await orders()
  const cancel=await capture('cancel')
  assert.match(cancel.desk,/Selected.*West exit.*Bergen/)
  assert.deepEqual(cancel.orders,west.orders)
  await compare.click()
  await action('confirmPassage').click()
  await orders()
  const switched=await capture('east')
  assert.match(switched.desk,/Selected.*East exit/)
  assert.match(switched.desk,/Alternate.*West exit.*Bergen/)
  await saveReload([...first,[time,'guide',null],[time,'divert',null]],'East exit',true)
  const end=await capture('east-restored')
  assert.deepEqual(end.orders,switched.orders)
  assert.match(end.desk,/Selected.*East exit/)
  assert.match(end.helm,/Auto helm/i)
  await p.close()
  console.log(width,stamp,'Bergen in West exit, restored manual West and Auto East')
}
try{
  await check(960,600,120,'[5,48,860,[[0,"crossing",1]],1157355443]')
  await check(1280,720,100,'[4,118,880,[[0,"crossing",1]],1547400766]')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
