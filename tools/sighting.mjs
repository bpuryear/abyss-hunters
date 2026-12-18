// #397. Rebuild the return from the same inputs the browser saves at 00:12.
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

const out=process.env.OUT||'results/sighting',url='http://localhost/play'
await mkdir(out,{recursive:true})
const prior=process.argv.includes('--prior-brief')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
function checkpoints(mission){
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
  issue('survey','Sonar')
  while(s.time<12)tick()
  assert.equal(s.battle.reportUntil.C05,192)
  issue('select','C05')
  const initial=checkpoint()
  issue('submitSighting','C05')
  const accepted=checkpoint()
  issue('guide')
  while(s.time<2000&&s.battle.plan.seconds!==s.goal.hold-1)tick()
  assert.equal(s.battle.plan.seconds,s.goal.hold-1)
  const returning=checkpoint()
  return {initial,accepted,returning,inputs,time:s.time}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={prior,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale,method){
  const mission=method==='pointer'?'raider':'sweep'
  const {initial,accepted,returning,inputs,time}=checkpoints(mission)
  const run={width,height,scale,method,mission,inputs}
  const store=(stage,value)=>writeFile(out+'/'+mission+'-'+stage+'.json',value+'\n')
  await store('initial',initial)
  await store('accepted',accepted)
  await store('returning',returning)
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:initial},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88})
  const use=q=>method==='pointer'?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const raw=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function slot(){
    const value=await raw()
    return loadCaptain({getItem:()=>value})
  }
  async function resume(time){
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  const button=p.locator('[data-act=submitSighting]:visible')
  async function checkAccepted(){
    assert.match(await button.innerText(),/accepted/i)
    assert.ok(await button.isDisabled())
    assert.equal(await p.innerText('#clock'),'00:12')
  }
  async function brief(stage){
    const before=await raw(),time=await p.innerText('#clock')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const text=run[stage]=await p.innerText('#panel')
    console.log(width,stage,text.split('\n').slice(-8))
    await shot(stage)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.equal(await raw(),before)
    assert.equal(await p.innerText('#clock'),time)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(time==='00:00'){
      if(prior)assert.match(text,/Request a report in Contacts/)
      else{
        assert.match(text,/Fleet · Kelda · Track · 180 s left/)
        assert.match(text,/Select Kelda in Contacts.*Resume time once preparation starts/)
        assert.doesNotMatch(text,/Request a report|Send Kelda|Fleet accepted/)
      }
    }else if(!prior){
      if(stage==='local')assert.match(text,/Send Kelda sighting to Fleet/)
      else{
        assert.match(text,/Fleet accepted Kelda sighting from 00:12/)
        assert.doesNotMatch(text,/Send Kelda|Accepted at 00:12/)
      }
    }
  }
  async function pursuit(stage){
    const next=await slot(),state=next.replay.state
    assert.equal(state.battle.career.mission,'pursuit')
    assert.equal(state.battle.career.second,true)
    assert.equal(state.battle.reportUntil.C05,180)
    assert.ok(state.contacts.some(v=>v.id==='C05'&&!v.loss))
    assert.equal(state.battle.selected,null)
    await brief(stage+'Brief')
    await use('#contactToggle')
    run[stage]=await p.innerText('#unitList [data-unit=C05]')
    assert.match(run[stage],/Kelda/i)
    assert.match(run[stage],/03:00/)
    await shot(stage)
  }
  try{
    await p.goto(url)
    await resume(12)
    await brief('local')
    await use('#contactToggle')
    assert.match(await button.innerText(),/Send Kelda sighting/i)
    assert.ok(await button.isEnabled())
    await shot('contacts')
    if(method==='keyboard')await button.press('Enter')
    else await button.click()
    await checkAccepted()
    run.accepted=await button.innerText()
    await shot('accepted')
    await use('#deskClose')
    await brief('sent')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer')
    assert.equal(await raw(),accepted)
    await p.reload()
    await resume(12)
    await brief('sentReload')
    assert.equal(run.sent,run.sentReload)
    await use('#contactToggle')
    await checkAccepted()
    await shot('restored')
    await p.evaluate(([key,value])=>localStorage.setItem(key,value),[captainKey,returning])
    await p.reload()
    await resume(time)
    await use('[data-act=pause]')
    await p.waitForSelector('#nextWar')
    run.port=await p.innerText('#panel')
    await shot('port')
    assert.match(run.port,/Kelda/i)
    assert.match(run.port,/Kelda sighting accepted · 06:00:12 UTC/)
    if(mission==='raider')assert.match(run.port,/Intercept Kelda incomplete/)
    assert.match(run.port,/0 t confirmed/)
    await store('port',await raw())
    const port=await slot()
    assert.equal(port.reports[0].time,time+1)
    assert.deepEqual(port.reports[0].sunk,[])
    await use('#nextWar')
    assert.equal(await p.locator('[data-war=raider]').count(),0)
    await use('[data-war=pursuit]')
    run.orders=await p.innerText('#panel')
    assert.match(run.orders,/From your 06:00:12 report/)
    assert.match(run.orders,/expires three minutes after departure/)
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    await shot('orders')
    assert.match(run.orders,/Pursue Kelda/i)
    await use('#sailWar')
    assert.deepEqual((await slot()).reports,port.reports)
    assert.equal(await p.innerText('#clock'),'00:00')
    await pursuit('sailed')
    const saved=await raw()
    await store('pursuit',saved)
    await p.reload()
    await resume(0)
    assert.equal(await raw(),saved)
    await pursuit('reloaded')
    assert.equal(run.reloaded,run.sailed)
    assert.equal(run.sailedBrief,run.reloadedBrief)
    await use('#unitList [data-unit=C05]')
    assert.ok(!await button.isVisible())
    await use('#deskClose')
    await use('#ownWeapons')
    assert.ok(await p.isEnabled('[data-act=prepareSingle]'))
    assert.equal(await raw(),saved)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120,'keyboard')
  await play(1920,1080,150,'pointer')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
