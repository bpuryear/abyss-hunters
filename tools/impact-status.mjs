import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const vertical=process.argv.includes('--vls'),priorBrief=process.argv.includes('--prior-brief')
const scale=Number(process.env.SCALE||120)
const out=process.env.OUT||'results/impact-status'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(time){
  const s=startCareerPatrol('raider')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare',vertical?'vls':'single')
  until(vertical?28:16)
  issue('fire')
  if(time>51){
    until(52)
    issue('prepare','single')
    until(56)
    issue('fire')
  }
  until(time)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Ames',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const pointer=process.argv.includes('--pointer')
const result={vertical,priorBrief,scale,pointer,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),baseline,runs:[],errors:[]}
try{
  const p=await browser.newPage({offline:true,viewport:{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true})},{name:'abyss.captain.1',value:fixture(51)}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  async function use(selector){
    const el=p.locator(selector+':visible')
    if(!pointer)return el.press('Enter')
    const {x,y,width,height}=await el.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function seek(){
    await p.keyboard.press('n')
    for(let i=0;i<20&&!await paused();i++)await p.clock.fastForward(500)
    assert.ok(await paused())
  }
  async function inspect(time,label){
    assert.equal(await p.innerText('#clock'),clock(time))
    const capture=name=>p.screenshot({path:out+'/'+label+'-'+name+'.jpg',quality:87})
    const run={label,plan:await p.innerText('#wakePlan'),track:await p.innerText('[data-act=trackWeapon]'),event:await p.innerText('#eventStrip')}
    result.runs.push(run)
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    await use('#contactToggle')
    run.contacts=await p.innerText('#unitList')
    run.weapons=await p.innerText('#weaponDrawer')
    await capture('chart')
    if(time===92){
      await use('#openReports')
      run.reports={}
      for(const t of [92,52,12]){
        await p.locator('#reportTime input').fill(String(t))
        const footer=run.reports[t]=await p.innerText('#reportDesk footer strong')
        assert.match(footer,/Kelda/)
        if(baseline||t===12)assert.doesNotMatch(footer,/Confirmed sunk|Damaged/)
        else assert.match(footer,t===52?/Damaged/:/Confirmed sunk/)
        if(label==='0132')await capture('reports-'+t)
      }
      await use('#closeReports')
    }
    await use('#deskClose')
    await use('#closeWeapons')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    run.brief=await p.innerText('#panel')
    run.overflow=await p.locator('.briefBody').evaluate(el=>el.scrollHeight-el.clientHeight)
    await capture('brief')
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.ok(await paused())
    if(!priorBrief&&!baseline){
      assert.ok(run.brief.includes(time===92?'Kelda · Confirmed sunk · 01:32':'Kelda · Damaged · 00:52'))
      assert.match(run.brief,/After closing orders, W toggles the live impact camera/)
      assert.equal(run.brief.includes('Ready to launch'),time===56)
      assert.equal(run.brief.includes('One more hit'),time!==92)
      assert.equal(run.overflow,0)
    }
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    run.history=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>[+r.dataset.time,r.innerText]))
    const sunk=time===92
    const status=sunk?baseline?'Lost':'Confirmed sunk':'Damaged'
    assert.equal(run.track,baseline?'Track weapon [W]':'View impact [W]')
    assert.ok(run.plan.includes(sunk&&baseline?'Sunk':status),run.plan)
    if(time===56&&!baseline)assert.match(run.plan,/00:52/)
    assert.ok(run.event.includes(clock(sunk?92:52))&&run.event.includes('Kelda · '+status),run.event)
    assert.ok(run.contacts.includes('Kelda')&&run.contacts.includes(status),run.contacts)
    assert.ok(run.weapons.includes('Kelda')&&run.weapons.includes(
      sunk?'Confirmed sunk':time===56?'Single · Ready to launch':'Damaged'),run.weapons)
    const entries=phrase=>run.history.filter(([,text])=>text.startsWith(phrase)).map(([t])=>t)
    assert.deepEqual(entries('Kelda · Damaged'),[52])
    assert.deepEqual(entries('Kelda · Confirmed sunk'),sunk?[92]:[])
    assert.deepEqual(entries('Kelda · single torpedo ready'),vertical?(time===52?[]:[56]):time===52?[16]:[56,16])
    if(vertical)assert.deepEqual(entries('Kelda · VLS round ready'),[20])
    console.log(label,run.plan,run.track,run.event.trim())
    await capture('history')
    await p.keyboard.press('Escape')
  }
  await use('#continueCareer')
  assert.equal(await p.innerText('#clock'),clock(51))
  await seek()
  await inspect(52,'0052')
  await use('#ownWeapons')
  await use('[data-act=prepareSingle]')
  await seek()
  await inspect(56,'0056')
  await use('#ownWeapons')
  await use('[data-act=fire]')
  await seek()
  if(!vertical&&!baseline){
    assert.equal(await p.innerText('#clock'),'01:28')
    result.splash=await p.innerText('#crewCall')
    assert.match(result.splash,/Charges in the water/)
    await seek()
  }
  await inspect(92,'0132')
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const packet=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
  const expected=fixture(92)
  assert.equal(await packet(),expected)
  result.packetSha256=createHash('sha256').update(expected).digest('hex')
  await p.reload()
  await use('#continueCareer')
  await inspect(92,'0132-reload')
  assert.equal(await packet(),expected)
  assert.deepEqual(result.runs[3],{...result.runs[2],label:'0132-reload'})
  if(process.argv.includes('--camera')){
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    await p.keyboard.press('Escape')
    await use('#deskClose')
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(200)
    result.camera=await p.innerText('#watch')
    assert.match(result.camera,/Impact camera/)
    await p.screenshot({path:out+'/impact.jpg',quality:90})
    await p.keyboard.press('w')
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('[data-act=trackWeapon]'),'View impact [W]')
    assert.equal(await p.innerText('#clock'),'01:32')
    assert.ok(await paused())
    assert.equal(await packet(),expected)
  }
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
