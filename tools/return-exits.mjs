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

// Add --history for the five West returns, plus --baseline for a pre-history BUILD.
const history=process.argv.includes('--history')
const baseline=process.argv.includes('--baseline')
const cases=history?[
  ['West',1627],['West',1705,'West',510],['West',1705,'West',540],
  ['West',1825,'East',510],['West',1830,'East',540]
]:[['East',1695,'East',510],['West',1825,'East',510]]
const out=process.env.OUT||'/tmp/return-exits'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {slots,startSlot}=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const hash=value=>createHash('sha256').update(value).digest('hex')

function checkpoint(exit,arrival,booked,time){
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
  if(booked!=='East')turn()
  if(booked){
    sail(time)
    issue('bookExit')
    if(exit!==booked)turn()
  }
  const checkpointTime=history?1500:arrival-30
  sail(checkpointTime)
  assert.ok(saveCaptain(career,s,inputs,raw,storage).ok)
  const saved=decode(raw).replay.state
  assert.equal(saved.time,checkpointTime)
  const booking=booked?{time,lane:booked==='East'?'main':'alternate'}:undefined
  assert.deepEqual(saved.battle.exitBooking??undefined,booking)
  assert.equal(saved.goal.name,exit+' exit')
  return {raw,booking,booked,time}
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:hash(body),runs:[],errors:[],passed:false}
async function play(width,height,scale,exit,arrival,{raw,booking,booked,time}){
  const url='http://localhost/play',run={width,height,scale,exit,checkpoint:hash(raw)}
  const label=history?(booked?booked+'-'+time:'unbooked'):exit
  if(history)run.choice=label
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=id=>p.locator('#'+id+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+label+'-'+stage+'.jpg',quality:90})
  async function review(stage){
    const before=await slot()
    const times=await p.innerText('#captainReview .reviewLedger section:last-child .reviewTimes')
    assert.ok(times.includes('via '+exit+' exit'),times)
    assert.equal(await p.innerText('#patrolEvent2'),'View return')
    if(history)assert.doesNotMatch(await p.innerText('#captainReview'),/booked|booking/i)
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
    const bookings=[],detail=await p.innerText('#eventFrame section p')
    if(history){
      const clock=time===510?'06:08:30':'06:09:00'
      if(booking&&!baseline)assert.ok(detail.includes('You booked '+booked+' at '+clock+' UTC.'),detail)
      else assert.doesNotMatch(detail,/booked/i)
      const seek=p.locator('#eventSeek')
      const last=Number(await seek.getAttribute('max'))
      for(let i=0;i<=last;i++){
        await seek.fill(String(i))
        const name=await p.innerText('#eventFrame h3')
        if(/booked/i.test(name)){
          bookings.push({title:name,focus:await p.textContent('#eventFrame svg tspan'),second:Number(await p.getAttribute('#eventFrame','data-second')),
            date:await p.innerText('#eventFrame .captainDate')})
          await shot(stage+'-booking')
        }
      }
      assert.deepEqual(bookings,booking&&!baseline?[{title:booked+' booked',focus:booked+' exit',second:86400+time,
        date:'19 June · '+clock+' UTC'}]:[])
    }
    await enter('backToReview')
    assert.ok(await p.isVisible('#patrolEvent2:focus'))
    assert.equal(await slot(),before)
    return {times,title,second,focus,...(history?{bookings,detail}:{})}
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
    if(history)assert.equal(await p.innerText('#top [data-act=rate]'),'32×')
    for(let i=0;i<12&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(1000)
    const port=await slot()
    run.arrival=decode(port).career.secondReport
    if(history){
      run.portHash=hash(port)
      assert.deepEqual(run.arrival.booking,baseline?undefined:booking)
    }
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
    if(history)run.accordHash=hash(ended)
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
  for(const [exit,arrival,booked,time] of cases){
    const start=checkpoint(exit,arrival,booked,time)
    await play(1440,900,120,exit,arrival,start)
    await play(1920,1080,100,exit,arrival,start)
  }
  if(history)for(const width of [1440,1920]){
    const west=report.runs.filter(r=>r.width===width&&r.arrival.time===1705)
    for(const key of ['portHash','accordHash'])assert.equal(west[0][key]===west[1][key],baseline)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
