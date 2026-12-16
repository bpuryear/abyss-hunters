// Optional SEA=/tmp/late-sea.json starts the last case one second before returning.
// BUILD=dist/Abyss.html OUT=results/captain-late node tools/captain-late.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-late',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixtures=process.env.FIXTURES?JSON.parse(await readFile(process.env.FIXTURES,'utf8')):
  JSON.parse(await readFile(new URL('../docs/evidence/late-return/report.json',import.meta.url))).fixtures
const sea=process.env.SEA?JSON.parse(await readFile(process.env.SEA,'utf8')):null
const url='http://localhost/play',departure=86400,accord=89100
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
const stamp=t=>new Date(Date.UTC(1984,5,18,6,0,t)).toISOString().slice(11,19)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  fixtures,runs:[],errors:[],passed:false}

async function play(width,height,scale,time){
  const id=width+'-'+time,raw=fixtures[time],run={width,height,scale,time}
  report.runs.push(run)
  const startAtSea=!!sea&&time===90948
  const {portReport,seed}=decode(raw).career
  assert.equal(seed,7)
  assert.equal(portReport.time,time)
  assert.equal(portReport.mission,'ferry')
  assert.equal(portReport.responder,'Lark')
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:startAtSea?sea:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(startAtSea?120000:40000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
  async function resume(expected){
    await p.reload()
    await p.clock.fastForward(100)
    assert.equal(await slot(),expected)
    await enter('#continueCareer')
    assert.equal(await slot(),expected)
  }
  async function service(){
    const text=await p.innerText('#captainReview')
    assert.equal(await p.locator('.reviewLedger section').count(),1)
    assert.match(text,/1 patrol · 1 return\b/)
    assert.match(text,/Lark took Morrow’s passengers/)
    assert.doesNotMatch(text,/Patrol 2|You brought|Assignment completed|cargo delivered/i)
    assert.ok(text.includes(stamp(time)+' return'),text)
    const totals=await p.locator('#reviewTotals').evaluate(el=>[el.dataset.assigned,el.dataset.completed,el.dataset.assisted])
    assert.deepEqual(totals,['1','0','0'])
    return text
  }
  async function timeline(capture){
    await enter('#openTimeline')
    const last=Number(await p.getAttribute('#eventSeek','max')),events=[]
    for(let i=0;i<=last;i++){
      if(i)await enter('#nextEvent')
      const event=await p.locator('#eventFrame').evaluate(el=>({
        second:Number(el.dataset.second),title:el.querySelector('h3').innerText,text:el.innerText
      }))
      assert.ok(event.second>=(events.at(-1)?.second??0))
      assert.ok(event.text.includes(stamp(event.second)))
      assert.doesNotMatch(event.title,/second departure|cargo aboard/i)
      if(capture&&event.second===accord)await shot('accord')
      if(capture&&/Return to Faslane/.test(event.title))await shot('return')
      events.push(event)
    }
    const returns=events.filter(e=>/Return to Faslane/i.test(e.title))
    const treaty=events.filter(e=>/accord/i.test(e.title))
    assert.deepEqual(returns.map(e=>e.second),[time])
    assert.deepEqual(treaty.map(e=>e.second),[accord])
    assert.equal(events.indexOf(returns[0])<events.indexOf(treaty[0]),time<accord)
    assert.match(treaty[0].text,time>accord?/at sea/i:/in Faslane/i)
    const late=events.filter(e=>e.title==='Still on first patrol')
    assert.deepEqual(late.map(e=>e.second),time>departure?[departure]:[])
    assert.equal(events.filter(e=>e.title==='Stayed at Faslane').length,time===departure?1:0)
    await enter('#backToReview')
    return events
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    if(startAtSea){
      await p.waitForSelector('#game.patrolShell #map:visible')
      await p.clock.fastForward(100)
      assert.equal(await slot(),sea)
      assert.equal(JSON.parse(sea).career.calendar,'1984-06-19T07:15:47Z')
      assert.ok(await p.isVisible('[data-act=pause].active'))
      run.atSea=await p.evaluate(()=>({
        clock:document.getElementById('clock').innerText,
        helm:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value)),
        task:document.getElementById('patrolTaskNow').innerText
      }))
      await shot('at-sea')
      await enter('[data-act=pause]')
      await p.clock.fastForward(1000)
      await p.waitForSelector('#captainReview:visible')
      assert.equal(await slot(),raw,'Live return must persist the expected 90948 packet')
      run.liveReturn=true
    }
    run.arrival=await p.innerText('#panel[open]')
    await shot('arrival')
    assert.equal(await p.isVisible('#reviewOrders'),time===departure)
    assert.equal(await p.isVisible('#waitAccord'),time>departure&&time<accord)
    if(time<accord){
      assert.ok(run.arrival.includes(stamp(time)))
      await enter('#serviceRecord')
      run.service=await service()
      await shot('service')
      await enter('#portBack')
      assert.equal(await slot(),raw)
      if(time===departure){
        await enter('#reviewOrders')
        run.board=await p.innerText('#patrolBoard')
        await shot('board')
        assert.ok(await p.isVisible('[data-patrol=replacement]'))
        assert.ok(await p.isEnabled('#sailPatrol'))
        assert.equal(await slot(),raw)
        await enter('#stayPort')
        await enter('#confirmStay')
      }else await enter('#waitAccord')
      const waiting=await slot()
      run.radio=await p.innerText('#panel[open]')
      await shot('radio')
      assert.equal(await p.innerText('#radioTime'),'06:44:55')
      await resume(waiting)
      assert.equal(await p.innerText('#panel[open]'),run.radio)
      await enter('#waitFast')
      await p.clock.runFor(250)
    }
    assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
    run.ending=await service()
    assert.ok(run.ending.includes(time>accord?'At sea at ceasefire':'In Faslane at ceasefire'))
    await shot('ending')
    const final=await slot()
    assert.deepEqual(decode(final).career.portReport,portReport)
    assert.equal(decode(final).career.secondReport,undefined)
    run.events=await timeline(true)
    assert.equal(await slot(),final)
    await resume(final)
    assert.equal(await service(),run.ending)
    assert.deepEqual(await timeline(false),run.events)
    assert.equal(await slot(),final)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    run.reload=true
    console.log(id,run.events.map(e=>e.second))
  }catch(e){
    await shot('failure')
    console.error(id,await p.innerText('#panel'))
    throw e
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,100]])
    for(const time of [86400,86401,90948])await play(...size,time)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
