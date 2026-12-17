// Reconstruct a verified return one second before port, then hand control
// to the browser. No hand-edited save or injected result.
import {chromium} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/war-return'
await mkdir(out,{recursive:true})
const body=await readFile('dist/Abyss.html')
const url='http://localhost/play'
const state=startCareerPatrol('wolf')
const inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value=null){
  record(inputs,state,key,value)
  if(key==='select')state.battle.selected=value
  else order(state,key,value)
}
function wait(n){
  while(n--&&!state.result){step(state);if(!state.result)respond(state)}
}
for(let i=0;i<4&&!state.battle.seen164.C04;i++){
  issue('survey','Sonar')
  wait(12)
}
issue('select','C04')
issue('prepare','heavy')
wait(24)
issue('fire')
wait(36)
issue('guide')
while(!state.result&&state.time<2000&&state.battle.plan.seconds!==state.goal.hold-1)wait(1)
assert.equal(state.battle.plan.seconds,state.goal.hold-1)
let raw=null
const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
assert.ok(saveWar({name:'Clarke',version:2,seed:7},[],state,inputs,null,storage).ok)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const errors=[]
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.captain.1',value:raw}]}
  ]}})
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.click('#continueCareer')
  await p.click('[data-act=pause]:visible')
  await p.waitForSelector('#nextWar')
  const report=await p.innerText('#panel')
  assert.match(report,/3,200 t confirmed/)
  await p.screenshot({path:out+'/1920-port.jpg',quality:85})
  await p.reload()
  await p.click('#continueCareer')
  assert.equal(await p.innerText('#panel'),report)
  await p.click('#nextWar')
  assert.equal(await p.locator('[data-war=wolf]').count(),0)
  assert.match(await p.innerText('#panel'),/Heavy round expended/)
  await p.click('#sailWar')
  await p.waitForSelector('#map:visible')
  raw=await p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
  const next=loadCaptain(storage).replay.state
  assert.equal(next.battle.career.mission,'raider')
  assert.equal(next.battle.career.heavySpent,true)
  assert.equal(next.contacts.some(v=>v.id==='C04'),false)
  await p.click('#patrolTaskNow')
  const orders=await p.innerText('#orderDetails')
  for(const field of ['Commander Clarke','19 June','UTC','Heavy upgrade spent','24 h remaining'])assert.ok(orders.includes(field),orders)
  await p.screenshot({path:out+'/1920-second-orders.jpg',quality:85})
  await p.click('#patrolDesk [data-act=brief]')
  const brief=await p.innerText('#panel')
  for(const field of ['Commander Clarke','19 June','UTC','Heavy upgrade spent','24 h remaining'])assert.ok(brief.includes(field),brief)
  await p.screenshot({path:out+'/1920-second-brief.jpg',quality:85})
  await p.keyboard.press('Escape')
  assert.equal(await p.innerText('#clock'),'00:00')
  assert.deepEqual(errors,[])
  console.log(report,await p.innerText('#patrolTaskNow'))
}finally{await browser.close()}
