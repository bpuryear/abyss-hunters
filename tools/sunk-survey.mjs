// OUT=/tmp/ames-new node tools/sunk-survey.mjs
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

const out=process.env.OUT||'results/sunk-survey'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(){
  const s=startCareerPatrol('raider')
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
  issue('survey','Sonar')
  until(12)
  assert.equal(s.battle.reportUntil.C05,192)
  issue('select','C05')
  issue('prepare','heavy')
  until(36)
  issue('fire')
  until(72)
  assert.equal(s.battle.career.engagements.find(e=>e.id==='C05').sunkAt,72)
  until(180)
  issue('survey','Sonar')
  until(191)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Ames',seed:7},[],s,inputs,null,storage).ok)
  assert.equal(JSON.parse(JSON.parse(storage.value).journal[0].log)[0],115)
  return storage.value
}

const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
const result={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function play(raw,width,height,scale){
  const run={width,height,scale}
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
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:87})
  const kelda=p.locator('#unitList [data-unit=C05]')
  const tern=p.locator('#unitList [data-unit=C06]')
  async function resume(at){
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(at))
    assert.ok(await paused())
  }
  async function seek(){
    await p.keyboard.press('n')
    for(let i=0;i<15&&!await paused();i++)await p.clock.fastForward(500)
    assert.ok(await paused())
    return {time:await p.innerText('#clock'),reason:await p.innerText('#hintText')}
  }
  async function inspect(label){
    await use('#contactToggle')
    assert.equal(await kelda.count(),0)
    assert.match(await tern.innerText(),/Tern/i)
    assert.match(await tern.innerText(),/03:00/)
    assert.match(await p.innerText('#patrolTaskNow'),/Kelda sunk/i)
    const contacts=await p.innerText('#unitList')
    await shot(label+'-contacts')
    await use('#deskClose')
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    const history=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>[+r.dataset.time,r.innerText]))
    assert.deepEqual(history.filter(([,line])=>/^Kelda · (Lost|Confirmed sunk)/.test(line)).map(([time])=>time),[72])
    assert.ok(history.some(([time,line])=>time===12&&line==='Sonar · Kelda reported'))
    assert.ok(history.some(([time,line])=>time===192&&line==='Kelda · Sonar report expired (issued 00:12)'))
    assert.deepEqual(history.filter(([,line])=>line==='Sonar · Tern reported').map(([time])=>time),[192])
    assert.ok(!history.some(([time,line])=>time===192&&/Kelda (reported|renewed)/i.test(line)))
    await shot(label+'-watch')
    await p.keyboard.press('Escape')
    return {contacts,history}
  }
  await resume(191)
  await use('#contactToggle')
  run.before=await kelda.innerText()
  assert.match(run.before,/00:01/)
  assert.match(run.before,/Confirmed sunk/i)
  await use('#deskClose')
  run.stop=await seek()
  console.log(width,run.stop)
  assert.equal(run.stop.time,clock(192))
  assert.ok(run.stop.reason.endsWith('Sonar · Tern reported'))
  assert.doesNotMatch(run.stop.reason,/expired|renewed|Kelda/i)
  await shot('delivery')
  run.after=await inspect('after')
  await p.keyboard.press('Escape')
  await use('[data-act=saveCaptain]')
  assert.match(await p.innerText('#panel'),/Patrol saved/i)
  await resume(192)
  run.reload=await inspect('reload')
  assert.deepEqual(run.reload,run.after)

  // Finish the living deck and check both ways of ordering another survey.
  run.remaining=[]
  for(const time of [204,216]){
    await use('#contactToggle')
    await p.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
    await use('#deskClose')
    const stop=await seek()
    run.remaining.push(stop)
    assert.equal(stop.time,clock(time))
    assert.match(stop.reason,/Sonar · (Skeld|Petrel) reported$/)
  }
  await use('#contactToggle')
  assert.equal(await kelda.count(),0)
  run.stations=await p.innerText('#surveyStations small')
  assert.equal(run.stations,'All current')
  const stations=p.locator('#surveyStations [role=group] button:visible')
  assert.deepEqual(await stations.allTextContents(),['Sonar','Visual','Radar'])
  assert.equal(await stations.evaluateAll(buttons=>buttons.every(b=>b.disabled)),true)
  await shot('current')
  await use('#openReports')
  await use('[data-sheet=Sonar]')
  run.request=await p.innerText('#requestReport')
  assert.equal(run.request,'All contacts current')
  assert.ok(await p.isDisabled('#requestReport'))
  await shot('log')
  await p.close()
}

try{
  const raw=fixture()
  for(const size of [[1440,900,120],[1920,1080,100]])await play(raw,...size)
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
