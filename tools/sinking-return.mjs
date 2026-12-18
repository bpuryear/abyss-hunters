// Continue all four browser saves from flight-launch.mjs --sinking through the next patrol.
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {startWarPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {stocked} from '../contact-watch.js'

const out=process.env.OUT||'results/flight-launch'
const report=JSON.parse(await readFile(out+'/report.json'))
assert.ok(report.sinking&&report.passed)
assert.equal(report.runs.length,4)
const packets=new Map()
for(const {id,save:hash} of report.runs){
  let raw=await readFile(out+'/'+id+'-report.json','utf8')
  assert.equal(createHash('sha256').update(raw).digest('hex'),hash)
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  let slot=loadCaptain(storage)
  function save(key){
    const {state,inputs}=slot.replay
    assert.ok(saveWar(slot.career,slot.journal.slice(0,slot.reports.length),state,inputs,slot.raw,storage).ok)
    slot=loadCaptain(storage)
    assert.ok(slot.career)
    if(packets.has(key))assert.equal(raw,packets.get(key))
    packets.set(key,raw)
  }
  function advance(time){
    const s=slot.replay.state
    while(!s.result&&s.time<time){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.time,time)
  }
  const {state,inputs}=slot.replay
  assert.equal(state.time,215)
  assert.equal(inputs.filter(i=>i[1]==='fire').length,1)
  assert.deepEqual(state.battle.career.engagements,[{id:'C05',orderId:'order-179',sunkAt:215}])
  record(inputs,state,'guide')
  order(state,'guide')
  advance(914)
  save('approach')
  advance(915)
  assert.equal(slot.replay.state.result,'win')
  save('port')
  const [first]=slot.reports
  assert.equal(first.exit,'East exit')
  assert.deepEqual(first.sunk,['C05'])
  assert.ok(first.heavySpent)
  assert.throws(()=>startWarPatrol(slot,'raider'),/Orders unavailable/)
  slot.replay={state:startWarPatrol(slot,'wolf'),inputs:[[0,'ocean207-2',0,'manual']]}
  advance(12)
  save('wolf')
  const s=slot.replay.state
  assert.equal(s.time,12)
  assert.equal(s.battle.career.mission,'wolf')
  assert.equal(stocked(s.battle,'heavy'),false)
  assert.ok(!s.contacts.some(v=>v.id==='C05'))
  assert.deepEqual(slot.reports,[first])
  console.log(id,first.stamp,first.exit,s.battle.ammo)
}
for(const [key,raw] of packets)await writeFile(out+'/'+key+'.json',raw)

// Sail from the replayed port with the real controls and compare the next save.
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
assert.equal(createHash('sha256').update(body).digest('hex'),report.sha256)
const errors=[]
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,150]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:captainKey,value:packets.get('port')},{name:'options',value:JSON.stringify({scale,muted:true})}]}
    ]}})
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
    const saved=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await shot('port')
    assert.match(await p.innerText('#panel'),/8,400 t confirmed/i)
    await use('#nextWar')
    await use('[data-war=wolf]')
    await shot('orders')
    assert.equal(await p.locator('[data-war=raider]').count(),0)
    assert.match(await p.innerText('#panel'),/5 torpedoes.*Heavy upgrade spent/i)
    assert.equal(await saved(),packets.get('port'))
    await use('#sailWar')
    await shot('depart')
    assert.match(await p.innerText('#patrolTaskNow'),/Sink Petrel/i)
    const pause='[data-act=pause]'
    for(let i=0;i<12;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),'00:12')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    assert.equal(await saved(),packets.get('wolf'))
    console.log(width,'second patrol matched replay')
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
