// OUT=/tmp/free-return node tools/free-return.mjs
// Simulate an uneventful patrol and leave the final second to the browser.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/free-return'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const state=startCareerPatrol('sweep')
const inputs=[[0,'ocean207-2',0,'manual']]
record(inputs,state,'guide',null)
order(state,'guide',null)
while(!state.result&&state.time<2000&&state.battle.plan.seconds!==state.goal.hold-1){
  step(state)
  if(!state.result)respond(state)
}
assert.equal(state.battle.plan.seconds,state.goal.hold-1)
let raw=null
const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
assert.ok(saveWar({name:'Park',version:2,seed:7},[],state,inputs,null,storage).ok)
const report={sha256:createHash('sha256').update(body).digest('hex'),time:state.time,inputs,runs:[],errors:[],passed:false}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const run={width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88})
  async function slot(){
    const data=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    return loadCaptain({getItem:()=>data})
  }
  await p.goto(url)
  await p.click('#continueCareer')
  await p.click('[data-act=pause]:visible')
  await p.waitForSelector('#nextWar')
  run.port=await p.innerText('#panel')
  await shot('port')
  assert.match(run.port,/Commander Park/)
  assert.match(run.port,/Free patrol/i)
  assert.match(run.port,/Returned via/)
  assert.match(run.port,/\b0 t confirmed/)
  const saved=await slot()
  assert.equal(saved.replay,null)
  assert.equal(saved.reports.length,1)
  const [first]=saved.reports
  assert.equal(first.time,state.time+1)
  assert.equal(first.mission,'sweep')
  assert.ok(first.exit)
  assert.deepEqual(first.sunk,[])
  assert.deepEqual(first.damaged,[])
  assert.equal(first.heavySpent,false)
  await p.reload()
  await p.click('#continueCareer')
  await p.waitForSelector('#nextWar')
  run.reloaded=await p.innerText('#panel')
  assert.equal(run.reloaded,run.port)
  await p.click('#nextWar')
  run.orders=await p.innerText('#panel')
  await shot('orders')
  assert.deepEqual(await p.locator('[data-war]:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.war).sort()),['raider','sweep','wolf'])
  await p.click('[data-war=raider]')
  assert.match(await p.innerText('#warBrief'),/Kelda/)
  await p.click('#sailWar')
  await p.waitForSelector('#map:visible')
  run.task=await p.innerText('#patrolTaskNow')
  assert.match(run.task,/^Sink Kelda/)
  await shot('sailed')
  const next=await slot()
  assert.deepEqual(next.reports,saved.reports)
  assert.equal(next.career.name,'Park')
  const patrol=next.replay.state
  assert.equal(patrol.battle.career.mission,'raider')
  assert.equal(patrol.battle.career.heavySpent,false)
  for(const id of ['C04','C05'])assert.ok(patrol.contacts.some(v=>v.id===id))
  console.log(width,run.port,run.task)
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
