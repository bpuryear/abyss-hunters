// npm run build && npm run offline && OUT=/tmp/free-mail node tools/free-mail.mjs
// OUT=/tmp/lark-focus node tools/free-mail.mjs --focus
// BUILD=/tmp/ebd07b8.html OUT=/tmp/free-mail-before node tools/free-mail.mjs --baseline
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'
import {serviceLedger} from '../captain-review.js'

const out=process.env.OUT||'results/free-mail'
const fixture=JSON.parse(await readFile('docs/evidence/second-patrol/m.json','utf8'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const port=Object.values(fixture.slots).find(raw=>decode(raw)?.inPort)
const first=decode(port).career
assert.equal(first.name,'Mackenzie')
assert.equal(first.portReport.responder,'Sable')
await mkdir(out,{recursive:true})
const focus=process.argv.includes('--focus')
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={focus,baseline,sha256:hash(body),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale,take,speed){
  const id=width+'-'+(speed?'pass-'+speed:take?'take':'decline'),run={width,height,scale,take,speed}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:port}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
    return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  async function advance(target){
    for(let i=0;i<65;i++){
      if(await p.isVisible('#panel[open]')){
        assert.equal(target,'port')
        return
      }
      const state=await read()
      if(state.time===target){
        if(!state.paused)await press('Space')
        assert.ok((await read()).paused)
        return
      }
      for(let j=0;j<6&&(await read()).rate!==32;j++)await press('t')
      if((await read()).paused)await press('Space')
      await p.clock.fastForward(1000)
    }
    throw Error('Did not reach '+target+' by '+await p.innerText('#clock'))
  }
  const button='[data-act=takeMail]'
  async function orders(stage,available){
    await enter('#patrolTaskNow')
    run[stage]=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot(stage)
    assert.equal(await p.isVisible(button),available,run[stage])
  }
  // The normal take/decline pair pauses to inspect Orders. This pair never
  // touches the controls from departure until the game returns to port.
  async function pass(){
    const departure=await slot()
    run.departure=hash(departure)
    if(speed===16){
      await enter('#speedEdit')
      for(let i=9;i<16;i++)await press('ArrowRight')
      await press('Escape')
    }
    for(let i=0;i<6&&(await read()).rate!==32;i++)await press('t')
    assert.equal((await read()).rate,32)
    await press('Space')
    const samples=run.samples=[],changes=run.changes=[]
    const arrival=speed===9?1267:750
    for(let time=32;time<arrival;time+=32){
      await p.clock.fastForward(1000)
      const state=await read()
      assert.equal(state.time,time)
      assert.equal(state.paused,false)
      assert.equal(state.rate,32)
      assert.deepEqual(state.helm,[22,speed,38])
      assert.equal(await slot(),departure)
      assert.ok(await p.isVisible('#map')&&!await p.isVisible('#patrolDesk')&&!await p.isVisible('#panel[open]'))
      if(changes.at(-1)?.task!==state.task){
        changes.push({time,task:state.task})
        await shot(String(time))
      }
      if(state.task.includes('Lark')){
        assert.equal(state.task,'Lark alongside · Optional mail\n'+(baseline?'Open Orders · By 06:15 UTC':'Orders while within 400 m'))
        samples.push(time)
      }
    }
    assert.deepEqual(samples,speed===9?[448,480,512,544,576,608]:[288,320])
    assert.match(changes.find(c=>c.time===samples.at(-1)+32).task,/Free patrol/)
    await p.clock.fastForward(1000)
    const raw=await slot(),saved=decode(raw)
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.secondReport,{time:arrival,collectedAt:null,...(baseline?{}:{exit:'East'})})
    run.port=hash(raw)
    run.assisted=serviceLedger(saved.career).assisted
    assert.equal(run.assisted,serviceLedger(first).assisted)
    console.log(id,samples,arrival)
    return run
  }
  async function focusedOffer(){
    const departure=await slot()
    run.departure=hash(departure)
    async function check(time){
      const state=await read()
      assert.deepEqual(state,{time,paused:false,rate:32,helm:[22,9,38],task:state.task})
      assert.equal(await slot(),departure)
      return state
    }
    async function status(stage,time,expected){
      run[stage]=await check(time)
      const desk=p.locator('#patrolDesk[data-page=Orders]:visible')
      assert.ok(await desk.isVisible())
      assert.equal(await desk.locator(button).count(),0)
      assert.equal(await desk.locator('[role=status]:focus').innerText({timeout:1500}),expected)
      run[stage].orders=await desk.innerText()
      await shot(stage)
    }
    for(let i=0;i<6&&(await read()).rate!==32;i++)await press('t')
    await press('Space')
    for(let t=32;t<=608;t+=32){
      await p.clock.fastForward(1000)
      run.approach=await check(t)
    }
    await orders('offer',true)
    await press('Tab')
    assert.equal(await p.locator(button+':focus').innerText({timeout:1500}),'Take island mail')
    await shot('focused')
    assert.match(run.offer,/400 m of Lark by 06:15 UTC/)
    const range=text=>Number(text.match(/Lark · (\d+) m away/)?.[1])
    if(baseline)assert.doesNotMatch(run.offer,/Lark · [0-9]+ m away/)
    else assert.ok(range(run.offer)<=400,run.offer)
    if(take){
      await press('Enter')
      assert.ok(!await p.isVisible('#patrolDesk'))
      run.accepted=await check(608)
      assert.match(run.accepted.task,/mail aboard/i)
      await shot('accepted')
    }else{
      await p.clock.fastForward(32)
      const outside=baseline?'Outside transfer circle · Free patrol continues':'Outside 400 m · Return within range before mail closes'
      await status('separated',609,outside)
      if(baseline)assert.doesNotMatch(run.separated.orders,/Lark · [0-9]+ m away/)
      else assert.ok(range(run.separated.orders)>400,run.separated.orders)
      await press('Enter')
      await status('stale',609,outside)
      assert.match(run.stale.orders,/400 m of Lark by 06:15 UTC/)
      assert.match(run.stale.task,/Free patrol/)
      for(let t=641;t<=897;t+=32){
        await p.clock.fastForward(1000)
        await check(t)
      }
      if(!baseline){
        await status('unreachable',897,'Too far to collect · Patrol continues')
        assert.match(run.unreachable.orders,/Lark out of reach/)
        assert.doesNotMatch(run.unreachable.orders,/Take mail within/)
      }
      await p.clock.fastForward(125)
      await status('expired',901,'Mail closed · Free patrol continues')
      assert.doesNotMatch(run.expired.orders,/Take mail within|Lark · \d+ m away/)
      await press('Escape')
    }
    for(let t=take?640:933;t<1267;t+=32){
      await p.clock.fastForward(1000)
      await check(t)
    }
    await p.clock.fastForward(1000)
  }
  async function checkpoint(){
    const before=await read()
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    assert.equal(career.mission,'explore')
    assert.deepEqual(career.portReport,first.portReport)
    assert.equal(replay.state.time,before.time)
    assert.equal(replay.state.goal.name,'East exit')
    assert.ok(!replay.state.battle.guided)
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
    assert.deepEqual(await read(),{...before,rate:1})
    return replay
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    if(!baseline){
      await enter('[data-patrol=onward]')
      assert.match(await p.innerText('#returnEstimate'),/Via Lark.*West · 28–33 min/s)
      assert.equal(await slot(),port)
    }
    await enter('[data-patrol=explore]')
    for(const area of ['West','Linden']){
      await enter('#area'+area)
      await shot(area==='Linden'?'board':'west')
      assert.equal(await slot(),port)
      if(baseline)continue
      const estimate=run[area+'Estimate']=await p.innerText('#returnEstimate')
      assert.match(estimate,area==='West'?/Direct return.*21–25 min.*25–30 min/s:/Via Linden.*21–25 min.*29–33 min/s)
      assert.match(estimate,/Via Lark \(022°\).*21–25 min.*28–34 min/s)
      assert.equal(await p.innerText('#returnEstimate thead .chosenExit'),area==='West'?'West exit':'East exit')
      assert.match(await p.textContent('#patrolMap'),/Lark · Optional/)
      const context=run[area+'Context']=await p.innerText('#patrolContext')
      assert.match(context,/400 m/)
      assert.match(context,/06:15 UTC/)
      assert.ok(context.includes('Deliver to Faslane for one assist.'),context)
      assert.ok(context.includes(area==='Linden'
        ?'At 9 kn · In range 06:07:27–06:10:08 UTC'
        :'At 9 kn · This course misses Lark'),context)
      assert.ok(await p.evaluate(()=>['#returnEstimate','#sailPatrol','#patrolContext'].every(selector=>{
        const el=document.querySelector(selector),r=el.getBoundingClientRect()
        return el.scrollWidth<=el.clientWidth+1&&[r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
      })))
    }
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    assert.deepEqual((await read()).helm,[22,9,38])
    if(speed)return await pass()
    if(focus)await focusedOffer()
    else{
      await advance(512)
      const {state:s}=await checkpoint()
      run.distance=Math.hypot(s.x-(500+s.time),s.y-2500)
      assert.ok(s.time===512&&run.distance<=400&&!s.battle.career.pickup?.at)
      run.approach=await read()
      await orders('offer',true)
      assert.match(run.offer,/400 m of Lark by 06:15 UTC/)
      assert.doesNotMatch(run.offer,/Open Orders/)
      assert.match(run.offer,/one assist/)
      if(take)await p.click(button)
      else await press('Escape')
      assert.ok(!await p.isVisible('#patrolDesk'))
      run.decision=await read()
      assert.deepEqual({...run.decision,task:run.approach.task},run.approach)
      assert.equal(/mail aboard/i.test(run.decision.task),take)
      const {state,inputs}=await checkpoint()
      run.inputs=inputs
      assert.deepEqual(inputs.filter(row=>row[1]==='takeMail'),take?[[512,'takeMail',null]]:[])
      assert.equal(state.battle.career.pickup?.at??null,take?512:null)
      await shot('resumed')
      await orders('restored',!take)
      await press('Escape')
      await advance(928)
      await orders('closed',false)
      await press('Escape')
      await advance('port')
    }
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    assert.match(run.returned,take?/Island mail delivered/:/Linden Roads patrol complete/)
    assert.equal(run.returned.includes('Island mail delivered'),take)
    const saved=decode(await slot())
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.portReport,first.portReport)
    run.result=saved.career.secondReport
    run.ledger=serviceLedger(saved.career)
    assert.equal(run.result.collectedAt,take?(focus?608:512):null)
    assert.equal(run.result.time,1267)
    assert.equal(run.ledger.assigned,0)
    assert.equal(run.ledger.assisted,take?2:1)
    const settled=await slot()
    for(let visit=0;!baseline&&visit<2;visit++){
      if(visit){
        await p.reload()
        await p.clock.fastForward(100)
        await enter('#continueCareer')
      }
      await enter('#serviceRecord')
      const record=await p.innerText('#captainReview')
      if(!visit)run.record=record
      else assert.equal(record,run.record)
      assert.equal(await p.getAttribute('#reviewTotals','data-assisted'),String(run.ledger.assisted))
      assert.equal(await p.getAttribute('#reviewTotals','data-assigned'),'0')
      assert.equal(await slot(),settled)
      const outcome=p.locator('#captainReview .reviewLedger section:last-child .reviewTimes + p')
      assert.equal(await outcome.innerText(),take
        ?(focus?'06:10:08':'06:08:32')+' · Sable took island mail from Lark on free patrol. Delivered to Faslane on return. One assist credited.'
        :'Linden Roads · No pickup assigned. Optional pickup closed at 06:15 UTC. Sable did not collect the island mail from Lark.')
      assert.equal(await p.innerText('#patrolEvent2'),take?'View return':'View departure')
      await shot(visit?'record':'record-before')
      for(const el of [outcome,p.locator('#patrolEvent2'),p.locator('#portBack')]){
        assert.ok(await el.evaluate(node=>{
          const r=node.getBoundingClientRect()
          return node.scrollWidth<=node.clientWidth+1&&[r.top+2,r.bottom-2].every(y=>node.contains(document.elementFromPoint(r.x+r.width/2,y)))
        }))
      }
      await enter('#patrolEvent2')
      assert.ok(await p.isVisible('#campaignTimeline #eventSeek:focus'))
      await enter('#backToReview')
      assert.ok(await p.isVisible('#patrolEvent2:focus'))
      assert.equal(await slot(),settled)
    }
    console.log(id,run.result,run.ledger.assisted)
    return run
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
  report.browser=browser.version()
  for(const size of [[1440,900,120],[1920,1080,100]]){
    if(!focus)await Promise.all([play(...size,false,9),play(...size,false,16)])
    if(baseline&&!focus)continue
    const [skipped,taken]=await Promise.all([play(...size,false),play(...size,true)])
    assert.deepEqual(skipped.approach,taken.approach)
    assert.equal(skipped.offer,taken.offer)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
