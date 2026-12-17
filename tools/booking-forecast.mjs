// npm run build && npm run offline && node tools/booking-forecast.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'/tmp/booking-play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {slots,startSlot}=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json'))
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
const hash=value=>createHash('sha256').update(value).digest('hex')
function checkpoint(port){
  let raw=port
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  const career=nextCaptain(decode(port).career,'replacement')
  assert.equal(career.seed,10)
  const {state:s,inputs}=prepareDeparture(career,true)
  assert.equal(s.targetHeading,334)
  while(!s.result&&s.time<510){step(s);respond(s)}
  for(const [key,value] of [['selectExit'],['guide'],['speed',9]]){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
  assert.equal(decode(raw).replay.state.time,510)
  return raw
}
const raw=checkpoint(slots[startSlot])
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:hash(body),checkpoint:hash(raw),runs:[],errors:[],passed:false}
async function play(width,height,scale,choice){
  const run={width,height,scale,choice},url='http://localhost/play'
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  async function paused(){
    assert.equal(await p.innerText('#clock'),'08:30')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    return {mode:await p.textContent('#helmMode'),heading:await p.inputValue('#heading'),
      speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')}
  }
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('#continueCareer:visible').press('Enter')
  await p.waitForSelector('#game.patrolShell #map:visible')
  run.before=await paused()
  assert.equal(await slot(),raw)
  await press('q')
  await p.clock.fastForward(2000)
  assert.equal(await p.innerText('#panelTitle'),'Compare exits')
  run.review=await p.innerText('#panel[open] #passageReview')
  if(choice==='keep')await shot('compare')
  assert.match(run.review,/Estimated finish 06:38:29 UTC/)
  assert.match(run.review,/If booked 06:28:15 UTC · 10 min 14 s earlier/)
  assert.deepEqual(await paused(),run.before)
  assert.equal(await slot(),raw)
  if(choice==='keep')await press('Escape')
  else await p.locator('#panel [data-act=bookExit]').press('Enter')
  await p.clock.fastForward(2000)
  assert.ok(!await p.isVisible('#panel[open]'))
  run.after=await paused()
  assert.deepEqual(run.after,run.before)
  assert.equal(await slot(),raw)
  await shot(choice)
  if(choice==='book'){
    await press('Escape')
    await p.locator('#panel [data-act=saveCaptain]').press('Enter')
    assert.equal(await p.innerText('#panelTitle'),'Patrol saved')
    const saved=await slot()
    run.booking=decode(saved).replay.state.battle.exitBooking
    assert.equal(run.booking.time,510)
    await p.reload()
    await p.locator('#continueCareer:visible').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),saved)
    run.reloaded=await paused()
    assert.deepEqual(run.reloaded,run.before)
    await shot('reloaded')
  }
  run.saved=hash(await slot())
  await press('Space')
  for(let i=0;i<5;i++)await press('t')
  assert.equal(await p.innerText('#top [data-act=rate]'),'32×')
  for(let i=0;i<120&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(500)
  run.clock=await p.innerText('#clock')
  await shot(choice+'-arrival')
  const settled=decode(await slot())
  run.calendar=settled.career.calendar
  run.arrival=settled.career.secondReport
  assert.equal(run.clock,choice==='keep'?'38:29':'28:15')
  assert.equal(run.arrival.time,choice==='keep'?2309:1695)
  assert.equal(run.calendar,'1984-06-19T06:'+run.clock+'Z')
  await p.close()
}
try{
  for(const choice of ['book','keep']){
    await play(1440,900,120,choice)
    await play(1920,1080,100,choice)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
