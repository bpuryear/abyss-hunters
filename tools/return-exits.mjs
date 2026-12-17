// npm run build && npm run offline && OUT=/tmp/return-exits node tools/return-exits.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'/tmp/return-exits'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {slots,startSlot}=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const hash=value=>createHash('sha256').update(value).digest('hex')

function checkpoint(exit,arrival){
  let raw=slots[startSlot]
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  const career=nextCaptain(decode(raw).career,'replacement')
  assert.equal(career.seed,10)
  const {state:s,inputs}=prepareDeparture(career,true)
  function sail(time){
    while(!s.result&&s.time<time){step(s);respond(s)}
    assert.equal(s.time,time)
  }
  function issue(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  function turn(){
    issue('selectExit')
    issue('guide')
    issue('speed',9)
  }
  sail(510)
  turn()
  issue('bookExit')
  if(exit==='West')turn()
  sail(arrival-30)
  assert.ok(saveCaptain(career,s,inputs,raw,storage).ok)
  const saved=decode(raw).replay.state
  assert.equal(saved.time,arrival-30)
  assert.deepEqual(saved.battle.exitBooking,{time:510,lane:'main'})
  assert.equal(saved.goal.name,exit+' exit')
  return raw
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:hash(body),runs:[],errors:[],passed:false}
async function play(width,height,scale,exit,arrival,raw){
  const url='http://localhost/play',run={width,height,scale,exit,checkpoint:hash(raw)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=id=>p.locator('#'+id+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+exit+'-'+stage+'.jpg',quality:90})
  async function review(stage){
    const before=await slot()
    const times=await p.innerText('#captainReview .reviewLedger section:last-child .reviewTimes')
    assert.ok(times.includes('via '+exit+' exit'),times)
    assert.equal(await p.innerText('#patrolEvent2'),'View return')
    await shot(stage)
    await enter('patrolEvent2')
    const title=await p.innerText('#eventFrame h3')
    const second=Number(await p.getAttribute('#eventFrame','data-second'))
    const focus=await p.textContent('#eventFrame svg tspan')
    assert.equal(title,'Return to Faslane')
    assert.equal(second,86400+arrival)
    assert.equal(focus,exit+' exit')
    assert.ok((await p.textContent('#eventFrame svg')).includes('FOCUS '+focus))
    await shot(stage+'-timeline')
    await enter('backToReview')
    assert.ok(await p.isVisible('#patrolEvent2:focus'))
    assert.equal(await slot(),before)
    return {times,title,second,focus}
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
    await p.keyboard.press('Space')
    for(let i=0;i<5;i++)await p.keyboard.press('t')
    await p.clock.fastForward(1000)
    run.arrival=decode(await slot()).career.secondReport
    assert.equal(run.arrival.time,arrival)
    assert.equal(run.arrival.exit,exit)
    await shot('port')
    await enter('serviceRecord')
    run.record=await review('record')
    await enter('portBack')
    await enter('waitAccord')
    await enter('waitFast')
    await p.clock.runFor(1000)
    const ended=await slot()
    assert.ok(decode(ended).ended)
    await p.reload()
    await p.clock.fastForward(100)
    await enter('continueCareer')
    assert.equal(await slot(),ended)
    assert.deepEqual(decode(ended).career.secondReport,run.arrival)
    run.reloaded=await review('accord')
    assert.deepEqual(run.reloaded,run.record)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const [exit,arrival] of [['East',1695],['West',1825]]){
    const raw=checkpoint(exit,arrival)
    await play(1440,900,120,exit,arrival,raw)
    await play(1920,1080,100,exit,arrival,raw)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
