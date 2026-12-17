// BUILD=dist/Abyss.html OUT=results/captain-credit node tools/captain-credit.mjs
// Share only A–D port and preview pairs for blind reading. The report contains the answer key.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-credit',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1440,height:900},url='http://localhost/play'
const cases=[
  ['A','free','Lark'],['B','ferry','Sable'],['C','free','Sable'],['D','ferry','Lark'],
  ['E','ferry','none',false],['F','free','Sable',false]
]
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
function advance(state,time){
  while(!state.result&&state.time<time){step(state);respond(state)}
}
function settle(career,state,previous=null){
  let raw=previous
  const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.equal(state.result,'win')
  assert.ok(settleCaptain(career,state,previous,storage).ok)
  assert.ok(decode(raw).inPort)
  return raw
}
// As in captain-save.test.js, vary relief availability only in fixture setup.
function first(mission,responder,available){
  const s=startCareerPatrol(mission)
  s.battle.career.reliefAvailable=available
  order(s,'heading',responder==='Sable'?22:36)
  advance(s,1200)
  order(s,'guide')
  advance(s,3600)
  const raw=settle(newCaptain('Sam Reid',mission),s)
  assert.equal(decode(raw).career.portReport.responder,responder)
  return raw
}
// Sail in Chromium, then drive the decoded launch through the actual return simulation.
function second(raw,mission){
  const {career,replay}=decode(raw)
  assert.equal(career.mission,mission)
  const s=replay.state,onward=mission==='onward'
  assert.equal(s.time,0)
  order(s,'heading',onward?22:335)
  if(!onward){advance(s,1600);order(s,'speed',0)}
  advance(s,2000)
  const result=settle(career,s,raw)
  assert.deepEqual(decode(result).career.secondReport,onward?
    {time:1267,collectedAt:447,exit:'East'}:{time:1764,collectedAt:463,exit:'West'})
  return result
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}
async function check(id,mission,responder,available=true){
  const raw=first(mission,responder,available)
  const next=available&&responder==='Sable'?'onward':'replacement'
  const label=mission==='ferry'?'Ferry request accepted':'Free patrol · Transfer optional'
  const credit=responder==='none'?'Morrow’s request remains open.':responder==='Sable'?
    (mission==='ferry'?'Ferry request complete. ':'')+'You brought Morrow’s passengers home.':
    (mission==='ferry'?'Transfer missed. ':'')+'Lark took Morrow’s passengers.'
  const run={id,mission,responder,available,next,credit,raw}
  report.runs.push(run)
  const p=await browser.newPage({viewport,offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const expect=(ok,msg)=>{if(!ok)report.losses.push(id+' '+msg)}
  async function resume(expected){
    await p.reload()
    await p.clock.fastForward(100)
    assert.equal(await slot(),expected)
    await enter('#continueCareer')
    assert.equal(await slot(),expected)
  }
  async function screen(stage,checkCredit=true){
    const text=run[stage]=await p.innerText('#panel[open]')
    await shot(stage)
    if(checkCredit){
      expect(text.split(credit).length===2,stage+' credit')
      expect(text.split(label).length===2,stage+' assignment')
      expect(text.includes('Transfer missed.')===(mission==='ferry'&&responder==='Lark'),stage+' missed transfer')
      expect(text.includes('Ferry request complete.')===(mission==='ferry'&&responder==='Sable'),stage+' completion')
      if(mission==='free')expect(!/transfer missed|missed the transfer|ferry request complete/i.test(text),stage+' false duty')
      if(responder!=='Sable')expect(!/you brought|Sable took Morrow/i.test(text),stage+' false credit')
    }
    if(!available)expect(!/Lark (?:took|covered|kept|can sail|sailed|missed)|island mail/i.test(text),stage+' invented sailing')
    return text
  }
  async function service(stage,count){
    await enter('#serviceRecord')
    const text=await screen(stage)
    assert.equal(text.split('Patrol 1 ·').length,2)
    assert.equal(text.split('Patrol 2 ·').length,count)
    await enter('#portBack')
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    const port=await screen('port')
    expect(await p.innerText('#panelTitle')==='HMS Sable · Patrol 1','port identity')
    expect(port.includes(label+'\nFaslane · '),'port assignment')
    await enter('#reviewOrders')
    const preview=await screen('preview',false)
    const yesterday=responder==='Lark'?'Lark covered the ferry, cancelling its supply run.':
      responder==='Sable'?'Sable brought Morrow’s passengers home.':'Morrow’s request remains open.'
    expect(preview.includes('18 June · '+yesterday),'dated outcome')
    expect(preview.includes('18 June 06:20')&&preview.includes('19 June 06:00'),'separate storm and assignment')
    run.options=await p.locator('[data-patrol]:visible').evaluateAll(rows=>rows.map(r=>[r.dataset.patrol,r.innerText]))
    run.brief=await p.innerText('#patrolBrief')
    assert.deepEqual(run.options.map(([key])=>key),[next,'explore'])
    console.log(id,'pair ready',run.options,report.losses)
    await resume(raw)
    assert.equal(await p.innerText('#panel[open]'),port)
    await service('service',1)
    await enter('#reviewOrders')
    await enter('[data-patrol='+next+']')
    assert.equal(await slot(),raw)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    const launch=await slot()
    assert.deepEqual(decode(launch).career.portReport,decode(raw).career.portReport)
    assert.equal(decode(launch).career.events.includes('lark-sailing'),next==='onward')
    const returned=second(launch,next)
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,returned])
    await resume(returned)
    const secondPort=await screen('returned',false)
    const delivery=next==='onward'?'Island mail':'Pier supplies'
    expect(await p.innerText('#panelTitle')==='HMS Sable · Patrol 2','second port identity')
    expect(secondPort.includes(delivery+'\nFaslane · '),'second port assignment')
    expect(secondPort.includes(delivery+' delivered.'),'second delivery')
    await service('both',2)
    await enter('#waitAccord')
    await enter('#waitFast')
    await p.clock.runFor(250)
    assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
    const ending=await screen('ending')
    const ledger=await p.locator('.reviewLedger section').allInnerTexts()
    assert.equal(ledger.length,2)
    assert.ok(ledger[0].includes(label)&&ledger[0].includes(credit))
    assert.ok(ledger[1].includes(delivery)&&ledger[1].includes('Cargo delivered'))
    const saved=await slot(),final=decode(saved)
    assert.ok(final.ended)
    run.final=final.career
    assert.deepEqual(final.career.portReport,decode(raw).career.portReport)
    assert.deepEqual(final.career.secondReport,decode(returned).career.secondReport)
    assert.equal(final.career.events.filter(e=>e==='ceasefire').length,1)
    await resume(saved)
    assert.equal(await p.innerText('#panel[open]'),ending)
    assert.equal(await p.locator('.reviewLedger section').count(),2)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const args of cases)await check(...args)
  for(const responder of ['Lark','Sable']){
    const [a,b]=report.runs.filter(r=>r.available&&r.responder===responder)
    assert.deepEqual(a.options,b.options)
    assert.equal(a.brief,b.brief)
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
