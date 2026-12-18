// BUILD=/tmp/expiry-original.html OUT=/tmp/sunk-before node tools/sunk-expiry.mjs --baseline
// OUT=results/sunk-expiry node tools/sunk-expiry.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/sunk-expiry'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(kind){
  const wolf=kind==='Petrel',sunk=kind!=='live',renew=kind==='renewal'
  const delay=kind==='simultaneous'||renew?0:5
  const name=wolf?'Petrel':'Kelda',id=wolf?'C04':'C05'
  const s=startCareerPatrol(wolf?'wolf':'raider',false,7,false,false,false,true,[],false,false)
  // Replay the original #372 saves on both builds, including the legacy renewal.
  s.battle.career.legacySurvey=true
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  for(let i=0;i<(wolf?4:1);i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  const expiry=s.battle.reportUntil[id]
  assert.equal(expiry,wolf?228:192)
  if(sunk){
    issue('select',id)
    issue('prepare','heavy')
    until(s.time+24)
    issue('fire')
    until(s.time+36)
    assert.equal(s.contacts.find(v=>v.id===id).loss,2)
    // Provide an independent, observable stop at or just after the boundary.
    until(expiry+delay-12)
    issue('survey',wolf||renew?'Sonar':'Radar')
  }
  until(expiry-1)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:wolf?'Elm':'Ames',seed:7},[],s,inputs,null,storage).ok)
  return {kind,name,id,expiry,sunk,delay,renew,raw:storage.value}
}

const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
const result={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function play({kind,name,id,expiry,sunk,delay,renew,raw},width,height,scale){
  const run={width,height,scale,kind}
  result.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:raw}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const target=p.locator('#unitList [data-unit='+id+']')
  await p.reload()
  await use('#continueCareer')
  run.start=await p.innerText('#clock')
  assert.equal(run.start,clock(expiry-1))
  assert.ok(await paused())
  await use('#contactToggle')
  run.before=await target.innerText()
  run.task=await p.innerText('#patrolTaskNow')
  if(sunk)assert.match(run.task,new RegExp(name+' sunk','i'))
  assert.match(run.before,/00:01/)
  assert.equal((baseline?/Lost/i:/Confirmed sunk/i).test(run.before),sunk)
  await use('#deskClose')
  async function seek(){
    await p.keyboard.press('n')
    for(let i=0;i<10&&!await paused();i++)await p.clock.fastForward(500)
    assert.ok(await paused())
    return {time:await p.innerText('#clock'),reason:await p.innerText('#hintText')}
  }
  run.stop=await seek()
  console.log(width,kind,run.stop)
  await p.screenshot({path:out+'/'+width+'-'+kind+'.jpg',quality:87})
  if(!sunk||baseline&&delay>0){
    assert.equal(run.stop.time,clock(expiry))
    assert.match(run.stop.reason,new RegExp(name+' · Report expired','i'))
  }
  if(sunk){
    if(baseline&&delay>0)run.next=await seek()
    const delivery=run.next??run.stop
    assert.equal(delivery.time,clock(expiry+delay))
    const expected=renew?'Sonar · Kelda renewed':name==='Petrel'?'Sonar · Kelda reported':'Radar · Petrel reported'
    assert.ok(delivery.reason.endsWith(expected),delivery.reason)
    if(!baseline)assert.doesNotMatch(delivery.reason,/expired/i)
  }
  await use('#contactToggle')
  run.after=await p.innerText('#unitList')
  if(renew)assert.match(await target.innerText(),/03:00/)
  else assert.equal(await target.count(),0)
  await use('#deskClose')
  await p.keyboard.press('k')
  await p.waitForSelector('#allLog:visible')
  run.history=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>[+r.dataset.time,r.innerText]))
  assert.ok(run.history.some(([time,line])=>time===expiry-180&&line==='Sonar · '+name+' reported'))
  assert.ok(run.history.some(([time,line])=>time===expiry&&line===name+' · '+(baseline?'report expired':'Sonar report expired (issued '+clock(expiry-180)+')')))
  await p.close()
}

try{
  const cases=['Kelda','Petrel','live','simultaneous','renewal'].map(fixture)
  for(const size of [[1440,900,120],[1920,1080,100]])for(const item of cases)await play(item,...size)
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
