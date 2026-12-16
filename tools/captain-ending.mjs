// BUILD=dist/Abyss.html OUT=results/captain-ending node tools/captain-ending.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {newCaptain,nextCaptain,settleCaptain,loadCaptain,saveCaptain,captainKey} from '../captain-save.js'
import {order,step} from '../sim.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-ending',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1440,height:900},url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})

// Generate both checkpoint packets via completed simulation turns and the real save API.
function fixtures(){
  let raw=null
  const store={getItem:()=>raw,setItem:(k,value)=>{assert.equal(k,captainKey);raw=value}}
  function sail(career,home){
    const s=startCareerPatrol(career.mission,career.events.includes('lark-sailing'))
    if(home)order(s,'heading',22)
    while(!s.result&&s.time<2699){step(s);respond(s)}
    if(home){
      assert.equal(s.result,'win')
      assert.equal(s.time,1267)
      assert.ok(settleCaptain(career,s,raw,store).ok)
      assert.ok(decode(raw).inPort)
    }else{
      assert.ok(!s.result)
      assert.equal(s.time,2699)
      assert.ok(saveCaptain(career,s,[[0,'ocean207-2',0,'manual']],raw,store).ok)
      assert.equal(decode(raw).replay.state.time,2699)
    }
    return raw
  }
  const first=decode(sail(newCaptain('Sam Reid','ferry'),true)).career
  assert.equal(first.portReport.responder,'Sable')
  const next=nextCaptain(first,'onward')
  const sea=sail(next,false)
  const port=sail(next,true)
  assert.equal(decode(port).career.secondReport.collectedAt,447)
  const s=startCareerPatrol('onward')
  const inputs=[[0,'ocean207-2',0,'manual'],[0,'heading',22],[0,'speed',6],[1870,'speed',0]]
  order(s,'heading',22)
  order(s,'speed',6)
  while(!s.result&&s.time<2099){
    if(s.time===1870)order(s,'speed',0)
    step(s)
    respond(s)
  }
  assert.equal(s.time,2099)
  // Branch the comparison from a clean slot without overwriting the return.
  raw=null
  const diversion=saveCaptain(next,s,inputs,null,store)
  assert.ok(diversion.ok)
  return {sea,port,diversion:diversion.raw}
}

// RECOVERY=1 forks Reid's recorded port save after taking both cargoes.
async function recoveryFixtures(){
  const trace=JSON.parse(await readFile(new URL('../docs/evidence/recorder-recovery/reid.json',import.meta.url)))
  let raw=trace.slots[trace.startSlot]
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(decode(raw).career,'recovery')
  assert.equal(career.name,'Reid')
  assert.equal(career.portReport.responder,'Lark')
  const {state:s,inputs}=prepareDeparture(career,true)
  function command(time,key,value){
    while(!s.result&&s.time<time){step(s);respond(s)}
    assert.equal(s.time,time)
    assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  command(576,'speed',0)
  command(608,'heading',108)
  command(608,'speed',9)
  command(768,'takeSupplies')
  assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
  const fork=raw
  function branch(home){
    raw=fork
    const {state,inputs}=decode(raw).replay
    const key=home?'guide':'speed',value=home?undefined:0
    assert.notEqual(order(state,key,value),false)
    record(inputs,state,key,value)
    while(!state.result&&state.time<2699){step(state);respond(state)}
    if(home){
      assert.equal(state.result,'win')
      assert.ok(settleCaptain(career,state,raw,store).ok)
      assert.ok(decode(raw).inPort)
    }else{
      assert.ok(saveCaptain(career,state,inputs,raw,store).ok)
      assert.equal(decode(raw).replay.state.time,2699)
    }
    return raw
  }
  return {sea:branch(false),port:branch(true)}
}

const recovery=process.env.RECOVERY==='1'
const checkpoints=recovery?await recoveryFixtures():fixtures()
const sizes=recovery?[{width:1440,height:900,scale:120},{width:1920,height:1080,scale:100}]:[viewport]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={...(recovery?{sizes}:{viewport}),browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  checkpoints,runs:[],errors:[],passed:false}
async function play(location,rate,{width,height,scale}=viewport){
  const options=scale?[{name:'options',value:JSON.stringify({scale})}]:[]
  const id=(recovery?width+'-':'')+location+'-'+rate+'x',raw=checkpoints[location],run={id,location,rate,width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[...options,{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
  async function resume(expected){
    await p.reload()
    await p.clock.fastForward(100)
    assert.equal(await slot(),expected)
    await enter('#continueCareer')
    assert.equal(await slot(),expected)
  }
  async function finish(stage){
    assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
    const text=run[stage]=await p.innerText('#panel[open]')
    console.log(id,stage,text)
    await shot(stage)
    assert.match(text,recovery?/Commander Reid/:/Sam Reid/)
    assert.match(text,/HMS Sable/)
    assert.match(text,/06:45/)
    assert.match(text,/Reykjavík/i)
    const entries=await p.locator('#captainReview .reviewLedger section').allInnerTexts()
    assert.equal(entries.length,2)
    if(recovery){
      const home=location==='port',credit=Number(home)
      assert.match(entries[0],/passengers boarded Lark/)
      assert.match(entries[1],/19 June · Recorder recovery[\s\S]*06:09:50 · Weather recorder aboard. 06:12:48 · West Pier supplies aboard/)
      assert.match(entries[1],home?/Both delivered to Faslane. One assignment and one West Pier assist credited/:/Both still aboard at ceasefire. No delivery credited/)
      assert.equal(text.includes('West Pier assist'),home)
      const totals=await p.locator('#reviewTotals').evaluate(el=>({...el.dataset}))
      assert.deepEqual(totals,{assigned:'1',completed:String(credit),assisted:'0',followups:String(credit)})
      run.totals=totals
    }else{
      assert.match(entries[0],/18 June · Ferry request[\s\S]*06:07:31/)
      assert.match(entries[1],/19 June · Island mail/)
      assert.match(entries[1],location==='port'?/06:07:27[\s\S]*delivered/i:/missed the mail/i)
    }
    assert.match(text,location==='port'?/2 patrols · 2 returns/:/2 patrols · 1 return/)
    assert.ok(await p.isVisible('#reviewHome:focus'))
    return text
  }
  try{
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(recovery&&location==='sea'){
      await p.focus('#continueCareer')
      run.hint=await p.getAttribute('#continueCareer','data-hint')
      await shot('hint')
      assert.match(run.hint,/Recorder \+ supplies aboard/)
      assert.match(run.hint,/06:45 UTC/)
    }
    await enter('#continueCareer')
    assert.equal(await slot(),raw)
    if(location==='diversion'){
      await p.waitForSelector('#game.patrolShell #map:visible')
      await p.clock.fastForward(100)
      run.closed=await p.innerText('#patrolTaskNow')
      assert.match(run.closed,/East exit closed/)
      assert.match(run.closed,/00:01/)
      await shot('closed')
      await press('Space')
      await p.clock.fastForward(500)
      await p.clock.fastForward(500)
      assert.equal(await p.innerText('#clock'),'35:00')
      run.open=await p.innerText('#patrolTaskNow')
      assert.match(run.open,/Hold 1 \/ 12/)
      await shot('open')
      assert.equal(await slot(),raw)
      return
    }
    if(location==='port'){
      assert.match(await p.innerText('#panelTitle'),/HMS Sable · Patrol 2/)
      await shot('port')
      await enter('#waitAccord')
      const waiting=await slot()
      assert.notEqual(waiting,raw)
      assert.equal(decode(waiting).career.waiting,true)
      assert.equal(decode(waiting).career.calendar,'1984-06-19T06:44:55Z')
      run.waiting=await p.innerText('#panel[open]')
      await resume(waiting)
      assert.equal(await p.innerText('#panel[open]'),run.waiting)
      assert.equal(await p.innerText('#radioTime'),'06:44:55')
      await shot('waiting')
      await enter(rate===1?'#waitNormal':'#waitFast')
      await p.clock.runFor(rate===1?4000:125)
      assert.equal(await p.innerText('#radioTime'),'06:44:59')
      assert.equal(await slot(),waiting)
      await p.clock.runFor(rate===1?1050:100)
    }else{
      await p.waitForSelector('#game.patrolShell #map:visible')
      assert.equal(await p.innerText('#clock'),'44:59')
      assert.ok(await p.isVisible('[data-act=pause].active'))
      if(recovery){
        await enter('#patrolTaskNow')
        run.orders=await p.innerText('#patrolDesk[data-page=Orders]')
        await shot('orders')
        assert.match(run.orders,/06:45 UTC/)
        assert.ok(!await p.isVisible('[data-act=takeSupplies]'))
        await press('Escape')
        assert.equal(await slot(),raw)
      }
      if(rate===32)for(let i=0;i<5;i++)await press('t')
      assert.equal(await p.innerText('[data-act=rate]'),rate+'×')
      await shot('at-sea')
      await press('Space')
      await p.clock.fastForward(rate===1?500:16)
      assert.equal(await p.innerText('#clock'),'44:59')
      await p.clock.fastForward(rate===1?500:32)
    }
    const text=await finish('ending')
    const settled=await slot(),saved=decode(settled)
    assert.ok(saved.ended)
    const c=run.career=saved.career
    assert.equal(c.calendar,'1984-06-19T06:45:00Z')
    assert.equal(c.ending.location,location)
    assert.equal(c.events.filter(e=>e==='ceasefire').length,1)
    assert.equal(c.events.filter(e=>e==='north-haven-diversion').length,1)
    assert.equal(c.ending.collectedAt,recovery?590:location==='port'?447:null)
    if(recovery)assert.equal(c.ending.suppliesAt,768)
    const earlier=decode(raw).career
    assert.deepEqual(c.portReport,earlier.portReport)
    assert.deepEqual(c.secondReport,earlier.secondReport)
    await p.clock.fastForward(2000)
    assert.equal(await slot(),settled)
    await resume(settled)
    assert.equal(await finish('restored'),text)
    if(!recovery&&location==='sea'){
      assert.equal(await p.innerText('#patrolEvent2'),'View deadline')
      await enter('#patrolEvent2')
      run.deadline=await p.innerText('#eventFrame')
      assert.match(run.deadline,/19 June · 06:15:00 UTC/)
      assert.match(run.deadline,/Mail pickup closed/)
      assert.match(run.deadline,/accepted the assignment/)
      await shot('deadline')
      await enter('#backToReview')
      assert.ok(await p.isVisible('#patrolEvent2:focus'))
      assert.equal(await slot(),settled)
    }
    await enter('#reviewHome')
    await enter('#continueCareer')
    assert.equal(await p.innerText('#panel[open]'),text)
    assert.equal(await slot(),settled)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  }catch(e){
    console.log(await p.locator('#panel').textContent())
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  if(!recovery)await play('diversion',1)
  for(const size of sizes)for(const location of ['sea','port']){
    for(const rate of [1,32])await play(location,rate,size)
    const [slow,fast]=report.runs.slice(-2)
    assert.deepEqual(slow.career,fast.career)
    assert.equal(slow.ending,fast.ending)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
