// BUILD=/tmp/pilot-before.html OUT=/tmp/sealed-old node tools/sealed-restore.mjs --baseline
// OUT=results/sealed-restore node tools/sealed-restore.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/sealed-restore'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:960,height:600},key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  method:'Custom Sealed watch at 120%. Stop at dispatch. Save and reload at 01:00 and on both sides of the 03:00 pilot choice.',
  stages:{},journals:{},errors:[],losses:[]}
const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
  {origin:new URL(url).origin,localStorage:[{name:'options',value:'{"scale":120}'}]}
]}})
p.on('pageerror',e=>report.errors.push(e.message))
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const press=k=>p.keyboard.press(k)
const act=id=>p.locator('[data-act='+id+']:visible').press('Enter')
const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
const check=(ok,msg)=>{if(!ok)report.losses.push(msg)}

async function capture(name){
  const state=report.stages[name]=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),f=document.activeElement
    const hit=el=>{
      const r=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }
    const buttons=[...document.querySelectorAll('#panel[open] button')].filter(el=>el.checkVisibility())
    return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
      focus:f.dataset.act||f.id||f.tagName,ring:f.matches(':focus-visible'),
      scale:parseFloat(getComputedStyle(document.documentElement).fontSize),
      shell:q('#game').classList.contains('patrolShell'),task:q('#patrolTaskNow').innerText,
      panel:q('#panel[open]')?.innerText,watchHit:hit(q('[data-act=watchEvent]')),
      actions:Object.fromEntries(buttons.map(el=>[el.dataset.act,hit(el)]))}
  })
  await p.screenshot({path:out+'/'+name+'.jpg',quality:89})
  assert.equal(state.scale,19.2)
  assert.ok(state.paused,name)
  if(!baseline)assert.ok(state.shell,name)
  if(state.actions.takePilot!==undefined)
    check(state.actions.close&&state.actions.takePilot,name+' boarding actions outside view')
  return state
}
async function advance(time){
  await press('Space')
  for(let i=0;i<5;i++)await press('t')
  await p.waitForFunction(t=>document.querySelector('#clock').innerText.startsWith(t)&&
    !!document.querySelector('[data-act=pause].active'),time)
}
async function viaOrders(name,expected){
  if(!baseline)await p.locator('#patrolTaskNow').press('Enter')
  assert.ok((await capture(name+'-orders')).watchHit)
  await p.click('[data-act=watchEvent]:visible')
  const dialog=await capture(name+'-dialog')
  assert.match(dialog.panel,expected)
  await press('Escape')
  if(await p.isVisible('#patrolDesk'))await press('Escape')
}
async function saveReload(name,seconds,boarding=false){
  const [previous]=await slots()
  await press('Escape')
  await act('saveLoad')
  await act('saveBattle')
  if(previous)await act('replaceBattle')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  const [raw,backup]=await slots()
  assert.equal(backup,previous)
  const {inputs,state}=decodeBattle(raw)
  const expected=[[0,'ocean112',0,'manual'],[60,'speed',0]]
  if(boarding)expected.push([180,'takePilot',null])
  assert.deepEqual(inputs,expected)
  assert.equal(state.time,seconds)
  assert.equal(state.battle.c.seed,512345145)
  if(boarding)assert.equal(state.battle.duty.boarding,'waiting')
  report.journals[name]=raw
  await p.reload()
  if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
  await act('continueBattle')
  await p.waitForSelector('#map:visible')
  const restored=await capture(name+'-reloaded')
  assert.ok(restored.clock.startsWith(seconds===60?'01:00':'03:00'))
  assert.deepEqual(restored.orders,[36,0,38])
  assert.equal(restored.focus,baseline?'chart':'external')
  assert.deepEqual(await slots(),[raw,previous])
  console.log(name,raw)
  return restored
}
try{
  await p.goto(url)
  await p.locator('#newPatrol').press('Enter')
  await act('planner')
  await p.click('[data-mission=watch]')
  await p.click('#advancedPlan')
  await p.fill('#encounterNumber','512345145')
  await press('Enter')
  await act('launchPlan')
  await p.waitForSelector('#map:visible')
  assert.deepEqual((await capture('opening')).orders,[36,9,38])
  await advance('01:00')
  await viaOrders('dispatch',/Relief/)
  await press('w')
  const station=await capture('station')
  assert.ok(station.actions.stationSpeed)
  await act('stationSpeed')
  await saveReload('one',60)
  await press('w')
  assert.match((await capture('station-return')).panel,/Keep 0 kn/)
  await press('Escape')
  await advance('03:00')
  await viaOrders('pilot',/relief pilot/)
  await press('w')
  const choice=await capture('choice')
  assert.match(choice.panel,/relief pilot/)
  await press('Escape')
  await saveReload('three',180)
  await press('w')
  const restored=await capture('pilot-return')
  assert.equal(restored.panel,choice.panel)
  assert.equal(restored.focus,baseline?'close':'panelTitle')
  if(!baseline){
    await press('Tab')
    assert.ok(await p.isVisible('#panel [data-act=close]:focus-visible'))
  }
  await press('Tab')
  const focus=await capture('take-focus')
  assert.ok(focus.focus==='takePilot'&&focus.actions.takePilot&&focus.ring)
  await press('Enter')
  const boarding=await saveReload('boarding',180,true)
  if(!baseline)assert.match(boarding.task,/05:15/)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
