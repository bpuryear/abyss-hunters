// #397 #22. Match a retained VLS round with a launch and a successful return.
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

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/vls-stores',url='http://localhost/play'
const hash=raw=>createHash('sha256').update(raw).digest('hex')
await mkdir(out,{recursive:true})
function fixture(fired){
  const branch=fired?'reload':'retained',mission='sweep'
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
  issue('select','C05')
  issue('submitSighting','C05')
  issue('prepare','vls')
  while(s.time<20)tick()
  if(fired){
    issue('fire')
    // The drive leak sinks Sable before return if left untreated.
    while(s.time<110)tick()
    issue('patch')
    respond(s)
  }
  while(s.time<150)tick()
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
  assert.deepEqual(first.sunk,[])
  assert.deepEqual(first.damaged,fired?['C05']:[])
  assert.equal(first.service.reload,fired)
  assert.equal(first.service.seconds,fired?18000:7200)
  assert.equal(first.service.kits,Number(fired))
  assert.equal(first.time,915)
  assert.equal(first.sighting.time,12)
  return {branch,fired,inputs,time,returning,first}
}

const fixtures=[fixture(false),fixture(true)]
for(const f of fixtures)await writeFile(out+'/'+f.branch+'-returning.json',f.returning+'\n')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:hash(body),browser:browser.version(),runs:[],errors:[]}

async function play({branch,fired,inputs,time,returning,first},width,height,scale,method){
  const run={branch,width,height,scale,method,inputs,hashes:{returning:hash(returning)}}
  report.runs.push(run)
  const prefix=out+'/'+width+'-'+branch+'-'
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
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
    run.hashes[stage]=hash(raw)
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
    assert.equal(b.ammo,6)
    assert.ok(!b.vlsSpent&&!b.career.heavySpent)
    assert.deepEqual(b.wake.stock,first.service.stock)
    assert.equal(contacts.some(v=>v.id==='C05'),!fired)
    assert.ok(contacts.some(v=>v.id==='C04'&&!v.loss))
    await shot(stage)
    return next.raw
  }
  try{
    await p.goto(url)
    if(!fired){
      // Preview the price on the first patrol, before restoring the matched return.
      await p.evaluate(key=>localStorage.removeItem(key),captainKey)
      await p.reload()
      await use('#newCareer')
      await p.fill('#captainName','Reid')
      await use('#choosePatrol')
      await use('[data-war=sweep]')
      await use('#sailWar')
      await p.waitForSelector('#map:visible')
      const start=await slot('start')
      await use('#ownWeapons')
      await use('[data-act=prepareVls]')
      run.firstCost=await p.innerText('#launchCost')
      if(!baseline)assert.match(run.firstCost,/Port reload · 2 h/)
      assert.equal(await p.innerText('#clock'),'00:00')
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),start.raw)
      assert.ok(await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
      await shot('choice')
      await p.evaluate(([key,raw])=>localStorage.setItem(key,raw),[captainKey,returning])
      await p.reload()
    }
    await resume(time)
    await use('[data-act=pause]')
    await p.waitForSelector('#nextWar')
    run.port=await p.innerText('#panel')
    run.service=await p.innerText('.warService')
    assert.match(run.port,/6 torpedoes retained/)
    assert.match(run.port,/Scheduled sailing · 19 Jun 06:00:00 UTC/)
    assert.ok(run.port.includes('Ready 18 Jun '+(fired?'11':'08')+':15:15'))
    assert.equal(run.port.includes('reload VLS (2 h)'),fired)
    assert.equal(run.port.includes('replace 1 repair kit (1 h)'),fired)
    if(!baseline)assert.equal(run.port.includes('1 VLS round retained'),!fired)
    assert.equal(await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight),0)
    await shot('port')
    const port=await slot('port')
    run.first=port.reports[0]
    assert.deepEqual(run.first,first)
    await use('#nextWar')
    await use('[data-war=wolf]')
    run.orders=await p.innerText('#panel')
    assert.match(run.orders,/6 torpedoes/)
    assert.match(await p.innerText('#verticalOrder'),fired?/unavailable against submarines/i:/Can damage Kelda/i)
    if(!baseline)assert.match(run.orders,/1 VLS round/)
    assert.equal(await p.locator('[data-war=pursuit]').count(),Number(!fired))
    assert.equal(await p.locator('[data-war=raider]').count(),0)
    assert.equal(await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight),0)
    await shot('orders')
    await use('#sailWar')
    const saved=await hunt('sailed',port)
    await p.reload()
    await resume(0)
    assert.equal(await hunt('reloaded',port),saved)
    assert.match(await p.innerText('#patrolTaskNow'),/Sink Petrel/i)
    await use('#ownWeapons')
    const action='[data-act=prepareVls]'
    assert.ok(await p.isVisible(action))
    assert.equal(await p.isEnabled(action),!fired)
    if(!fired){
      await use(action)
      assert.equal(await p.getAttribute(action,'aria-pressed'),'true')
      run.cost=await p.innerText('#launchCost')
      if(!baseline)assert.match(run.cost,/Final patrol/)
    }else assert.match(await p.innerText(action),/No surface target/i)
    run.inventory=await p.innerText('#weaponDrawer')
    if(!baseline)assert.match(run.inventory,/1 VLS round/)
    assert.equal(await p.innerText('#clock'),'00:00')
    await shot('inventory')
    run.overflow=await p.locator('#weaponDrawer, #tubePanel, #tubeNote, #launchCost:visible, [data-act=prepareVls]:visible').evaluateAll(nodes=>
      nodes.map(el=>({id:el.id||el.dataset.act,x:el.scrollWidth-el.clientWidth,y:el.scrollHeight-el.clientHeight})))
    for(const box of run.overflow)assert.ok(box.x<=1&&box.y<=1,JSON.stringify(box))
    assert.match(await p.innerText('#vlsLimit'),fired?/No surface target/i:/Kelda only/i)
    await slot('inventory')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const f of fixtures){
    await play(f,1440,900,120,'keyboard')
    await play(f,1920,1080,150,'pointer')
    assert.deepEqual(report.runs.at(-1).hashes,report.runs.at(-2).hashes)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
