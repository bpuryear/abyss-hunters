// #397 #6 #2. Same public contact, inspected traffic and clock. Only the watch order changes.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey} from '../captain-save.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'/tmp/station-identity-'+(baseline?'control':'final')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const url='http://localhost/play',viewport={width:1440,height:900},scale=120
await mkdir(out,{recursive:true})

function journal(station){
  const state=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value){
    if(key==='select')state.battle.selected=value
    else assert.ok(order(state,key,value),key)
    record(inputs,state,key,value)
  }
  issue('survey','Sonar')
  for(let i=0;i<12;i++){step(state);respond(state)}
  issue('select','C05')
  if(station==='Track')issue('updateContact','C05')
  else issue('survey',station)
  issue('select','P8')
  const store={raw:null,getItem(){return this.raw},setItem(_,raw){this.raw=raw}}
  assert.ok(saveWar({name:'Reid',seed:7,version:2},[],state,inputs,null,store).ok)
  return store.raw
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,viewport,scale,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
async function run(station){
  const raw=journal(station)
  const label=baseline?'Report':station==='Track'?'Kelda · Track update':'Radar report'
  const timer=seconds=>label+' in '+seconds+' s'
  const row={station,journal:hash(raw),shots:[]}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function shot(stage){
    const path=out+'/'+station+'-'+stage+'.jpg'
    await p.screenshot({path,quality:90})
    row.shots.push(path)
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const button=p.locator('#continueCareer')
    await button.hover()
    row.hint=await p.innerText('#menuHint')
    await shot('title')
    assert.ok(row.hint.includes(timer(12)),row.hint)
    await button.click()
    await p.waitForSelector('#map:visible')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await p.innerText('#clock'),'00:12')
    row.next=await p.innerText('#nextChange')
    await shot('chart')
    assert.equal(row.next,timer(12))
    await p.locator('#patrolTaskNow').press('Enter')
    row.orders=await p.innerText('#orderDetails')
    await shot('orders')
    assert.ok(row.orders.includes(timer(12)),row.orders)
    if(station==='Radar')for(const text of [row.hint,row.next,row.orders])assert.doesNotMatch(text,/Petrel/i)
    await p.locator('#deskClose').press('Enter')
    await p.locator('#contactToggle').press('Enter')
    row.inspected=await p.getAttribute('#unitList [aria-pressed=true]','data-unit',{timeout:3000})
    assert.equal(row.inspected,'P8')
    await p.locator('#deskClose').press('Enter')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    await p.locator('[data-act=pause]:visible').press('Enter')
    for(let i=0;i<11;i++)await p.clock.fastForward(1000)
    row.last=await p.innerText('#nextChange')
    assert.equal(row.last,timer(1))
    if(station==='Radar')assert.doesNotMatch(await p.innerText('#game'),/Petrel/i)
    await p.clock.fastForward(1000)
    row.clock=await p.innerText('#clock')
    assert.equal(row.clock,'00:24')
    row.after=await p.innerText('#nextChange')
    await p.locator('#contactToggle').press('Enter')
    await p.locator('#openReports').press('Enter')
    const received=p.locator('#reportRows button').first()
    row.delivery=await received.innerText()
    await shot('delivery')
    assert.equal(await received.locator('time').innerText(),row.clock)
    assert.equal(await received.locator('strong').innerText(),station==='Track'?'Kelda':'Petrel')
    assert.match(row.delivery,new RegExp(station,'i'))
    assert.ok(!row.after.includes(label+' in '))
    console.log(station,row.next,row.delivery)
  }finally{await p.close()}
}
try{
  await run('Radar')
  await run('Track')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
