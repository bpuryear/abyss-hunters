// #397. Matched Kelda encounters and Faslane returns.
import {inside} from '../battle.js'
import {warReport} from '../war-patrol.js'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const drive=process.argv.includes('--drive')
const late=process.argv.includes('--late')
const baseline=process.argv.includes('--baseline')
const film=process.argv.includes('--film')
const out=process.env.OUT||'results/faslane-service',url='http://localhost/play'
await mkdir(out,{recursive:true})
function fixture(branch,shots){
  const mission=branch==='other'?'wolf':'raider'
  const s=startCareerPatrol(mission),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
  }
  function tick(){
    step(s)
    assert.ok(!s.result)
    respond(s)
  }
  function checkpoint(){
    const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
    assert.ok(saveWar({name:'Reid',version:2,seed:7},[],s,inputs,null,storage).ok)
    return storage.raw
  }
  if(branch==='late'){
    // Keel damage accrues fractional hull points. One repair restores
    // propulsion. Pumps keep the remaining leak under control for return.
    issue('speed',0)
    issue('depth',220)
    while(s.time<225)tick()
    issue('depth',38)
    issue('repair')
    respond(s)
    while(s.time<285)tick()
    issue('pump')
  }else{
    issue('survey','Sonar')
    while(s.time<12)tick()
    assert.equal(s.battle.reportUntil.C05,192)
    issue('select','C05')
    for(let i=0;i<shots;i++){
      while(s.time<12+40*i)tick()
      issue('prepare','single')
      while(s.time<16+40*i)tick()
      issue('fire')
    }
    if(shots===1){
      while(s.time<106)tick()
      issue('patch')
      respond(s)
    }
    while(s.time<150)tick()
  }
  issue('guide')
  while(s.time<3000&&s.battle.plan.seconds!==s.goal.hold-1)tick()
  assert.equal(s.battle.plan.seconds,s.goal.hold-1)
  const returning=checkpoint(),time=s.time
  const restored=loadCaptain({getItem:()=>returning}).replay.state
  assert.equal(restored.time,time)
  step(restored)
  assert.equal(restored.result,'win')
  const first=warReport(restored)
  assert.equal(first.mission,mission)
  assert.deepEqual(first.sunk,shots===2?['C05']:[])
  assert.deepEqual(first.damaged,shots===1?['C05']:[])
  console.log(branch,first.stamp,first.exit)
  return {branch,shots,inputs,time,returning,first}
}

async function driveReturn(branch){
  const raw=(await readFile('docs/evidence/patch-water/before.json','utf8')).trim()
  const {career,replay:{state:s,inputs}}=loadCaptain({getItem:()=>raw})
  const storage={raw,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  function issue(key,value=null){
    assert.notEqual(order(s,key,value),false,key)
    record(inputs,s,key,value)
  }
  assert.equal(s.time,143)
  issue(branch)
  respond(s)
  while(s.time<3000&&s.battle.plan.seconds!==s.goal.hold-1){
    if(s.time===173){
      issue('breakOff')
      issue('heading',19)
    }
    if(s.targetSpeed&&inside(s))issue('speed',0)
    step(s)
    assert.ok(!s.result)
    respond(s)
  }
  const time=s.time
  assert.equal(time,branch==='patch'?1299:2475)
  assert.ok(saveWar(career,[],s,inputs,raw,storage).ok)
  const returning=storage.raw
  const restored=loadCaptain(storage).replay.state
  step(restored)
  assert.equal(restored.result,'win')
  const first=warReport(restored)
  assert.equal(first.service.seconds,branch==='patch'?10800:18000)
  return {branch,shots:1,inputs,time,returning,first}
}

const fixtures=drive?await Promise.all(['pump','patch'].map(driveReturn)):late?[fixture('late',0)]:['no-fire','damaged','sunk'].map(fixture)
if(!late&&!drive){
  const other=fixture('other',2)
  assert.deepEqual(other.inputs,fixtures[2].inputs)
  assert.equal(other.time,fixtures[2].time)
  fixtures.push(other)
}
for(const f of fixtures)await writeFile(out+'/'+f.branch+'-returning.json',f.returning+'\n')
if(process.argv.includes('--fixtures'))process.exit(0)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}

async function play({branch,shots,inputs,time,returning,first},width,height,scale,method){
  const run={branch,width,height,scale,method,inputs}
  report.runs.push(run)
  const prefix=out+'/'+width+'-'+branch+'-'
  const recordVideo=film?{dir:out,size:{width,height}}:undefined
  const p=await browser.newPage({offline:true,viewport:{width,height},recordVideo,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:returning},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=name=>p.screenshot({path:prefix+name+'.jpg',quality:90})
  function use(selector){
    const button=p.locator(selector+':visible')
    return method==='pointer'?button.click():button.press('Enter')
  }
  async function slot(stage){
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    await writeFile(prefix+stage+'.json',raw+'\n')
    return loadCaptain({getItem:()=>raw})
  }
  async function resume(t){
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(t))
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  async function hunt(stage,port){
    await p.waitForSelector('#map:visible')
    assert.equal(await p.innerText('#clock'),'00:00')
    const next=await slot(stage)
    assert.deepEqual(next.reports,port.reports)
    assert.deepEqual(next.journal[0],port.journal[0])
    const {battle:b,contacts}=next.replay.state
    run[stage]={mission:b.career.mission,second:b.career.second,ammo:b.ammo,stock:b.wake.stock,contacts:contacts.map(v=>v.id)}
    assert.equal(b.career.mission,'wolf')
    assert.equal(b.career.second,true)
    assert.equal(b.ammo,6-shots)
    assert.deepEqual(b.wake.stock,first.service.stock)
    assert.equal(contacts.some(v=>v.id==='C05'),shots===0)
    assert.ok(contacts.some(v=>v.id==='C04'&&!v.loss))
    await shot(stage)
    return next.raw
  }
  try{
    await p.goto(url)
    await resume(time)
    await use('[data-act=pause]')
    await p.waitForSelector('#nextWar')
    run.port=await p.innerText('#panel')
    if(drive&&!baseline)run.service=await p.innerText('.warService')
    assert.match(run.port,/Fjord reached the pilot station/)
    assert.ok(run.port.includes((6-shots)+' torpedoes retained'))
    if(drive){
      assert.match(run.port,/Scheduled sailing · 19 Jun 06:00:00 UTC/)
      assert.match(run.port,/Intercept Kelda incomplete/)
      assert.match(run.port,/Kelda damaged. No tonnage credited/)
      if(branch==='patch')assert.match(run.port,/replace 1 repair kit/)
      if(!baseline){
        assert.ok(run.port.includes(branch==='patch'?'replace 1 repair kit (1 h)':'Drive repairs (3 h)'))
        assert.ok(run.port.includes(branch==='patch'?'Ready 18 Jun 09:21:40':'Ready 18 Jun 11:41:16'))
      }
    }else if(!late){
      assert.ok(run.port.includes('Ready 18 Jun '+(shots===1?'09':'08')+':15:15'))
      assert.match(run.port,/Scheduled sailing · 19 Jun 06:00:00 UTC/)
      assert.doesNotMatch(run.port,/delayed sailing/)
    }else assert.match(run.port,/Ready 19 Jun 08:46:40 UTC/)
    assert.match(run.port,/Convoy log · 18 Jun 06:09:19 UTC/)
    assert.equal(await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight),0)
    if(branch==='other'){
      assert.match(run.port,/Hunt Petrel incomplete/i)
      assert.match(run.port,/Secondary target only/i)
    }else assert.doesNotMatch(run.port,/Secondary target only/i)
    if(branch==='sunk')assert.match(run.port,/Intercept Kelda complete/i)
    if(shots===2)assert.match(run.port,/Kelda confirmed sunk · 8,400 t/i)
    assert.equal(await p.innerText('.warRow.total span'),(shots===2?'8,400':'0')+' t confirmed')
    await shot('port')
    const port=await slot('port')
    run.first=port.reports[0]
    assert.deepEqual(run.first,first)
    await use('#nextWar')
    if(!baseline){
      assert.ok(run.port.includes(late?'21 h 13 min 20 s at sea':'Wait for scheduled sailing'))
      assert.equal(await p.innerText('#panelTitle'),'Patrol 2 of 2')
      assert.match(await p.innerText('.warStamp'),late?/SAIL · 19 JUNE 1984 · 08:46:40 UTC/i:/SAIL · 19 JUNE 1984 · 06:00:00 UTC/i)
      await use('[data-war=sweep]')
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),port.raw)
      await use('#warBack')
      assert.equal(await p.innerText('#panel'),run.port)
      assert.equal(await p.evaluate(()=>document.activeElement.id),'nextWar')
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),port.raw)
      run.previewReturned=true
      await use('#nextWar')
    }
    await use('[data-war=wolf]')
    run.orders=await p.innerText('#panel')
    assert.match(run.orders,shots===2?/VLS · Kelda sunk/i:shots?/VLS · Kelda under repair/i:/VLS · Kelda only/i)
    if(!shots)assert.match(run.orders,/Sinking Kelda earns tonnage only/i)
    else assert.doesNotMatch(run.orders,/Sinking Kelda earns tonnage only/i)
    if(shots===2)assert.match(run.orders,/Kelda confirmed sunk/i)
    assert.ok(run.orders.includes((6-shots)+' torpedoes'))
    if(shots===1)assert.match(run.orders,/Kelda under repair/)
    run.overflow=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    if(!baseline)assert.equal(run.overflow,0)
    await shot('orders')
    assert.match(run.orders,/Hunt Petrel/i)
    assert.equal(await p.locator('[data-war=raider]').count(),shots?0:1)
    assert.equal(await p.locator('[data-war=pursuit]').count(),0)
    await use('#sailWar')
    const saved=await hunt('sailed',port)
    await p.reload()
    await resume(0)
    assert.equal(await hunt('reloaded',port),saved)
    assert.match(await p.innerText('#patrolTaskNow'),/Sink Petrel/i)
    await use('#patrolTaskNow')
    run.task=await p.innerText('#orderDetails')
    await shot('task')
    if(!baseline&&drive){
      assert.match(run.service,/Weapons → Heavy · Firing uses your last upgrade \+ 1 torpedo/)
      assert.match(run.orders,/Weapons → Heavy · 1 upgrade left/)
      await use('#deskClose')
      await use('#ownWeapons')
      await use('[data-act=prepareHeavy]')
      run.inventory=await p.innerText('#weaponDrawer')
      assert.match(run.inventory,/5 torpedoes · 1 VLS round/)
      assert.match(run.inventory,/Select a live contact/i)
      assert.equal(await p.getAttribute('[data-act=prepareHeavy]','aria-pressed'),'true')
      assert.equal(await p.innerText('#clock'),'00:00')
      await shot('inventory')
    }
    if(late){
      for(const text of [run.port,run.orders,run.task]){
        if(baseline)assert.match(text,/\d+\.\d{5}/)
        else assert.doesNotMatch(text,/\d+\.\d{5}/)
      }
      if(!baseline){
        assert.match(run.port,/Hull integrity 60%/)
        assert.match(run.port,/Service delayed sailing by 2 h 46 min 40 s/)
        assert.match(run.orders,/Sailing delayed 2 h 46 min 40 s/)
        assert.match(run.orders,/21 h 13 min 20 s available/)
        assert.match(run.task,/21 h 13 min 20 s remaining/)
      }
    }
  }catch(e){await shot('failure');throw e}
  finally{
    const video=p.video()
    await p.close()
    if(video){
      await video.saveAs(prefix+'return.webm')
      await video.delete()
    }
  }
}
try{
  if(film)await play(fixtures[late?0:1],1440,900,120,'pointer')
  else for(const f of fixtures){
    await play(f,1440,900,120,'pointer')
    await play(f,1920,1080,drive||late?150:100,'keyboard')
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
