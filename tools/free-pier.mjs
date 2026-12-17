// npm run build && npm run offline && OUT=/tmp/free-pier node tools/free-pier.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'
import {serviceLedger} from '../captain-review.js'

const out=process.env.OUT||'/tmp/free-pier'
const fixture=JSON.parse(await readFile('docs/evidence/captain-credit/report.json','utf8'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const port=fixture.runs.find(run=>run.id==='A').raw
const first=decode(port).career
assert.equal(first.seed,7)
assert.equal(serviceLedger(first).assisted,0)
assert.equal(first.portReport.responder,'Lark')
await mkdir(out,{recursive:true})
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale,route){
  const take=route==='take'
  const id=width+'-'+route,run={width,height,scale,route,take}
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
  const button='[data-act=takeSupplies]'
  async function orders(stage,available){
    await enter('#patrolTaskNow')
    run[stage]=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot(stage)
    assert.doesNotMatch(run[stage],/recorder/i)
    assert.equal(await p.isVisible(button),available,run[stage])
  }
  async function setHelm(key,value){
    await enter('#'+key+'Edit')
    const delta=value-Number(await p.inputValue('#'+key))
    for(let i=0;i<Math.abs(delta);i++)await press(delta>0?'ArrowRight':'ArrowLeft')
    await press('Escape')
    assert.equal(Number(await p.inputValue('#'+key)),value)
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
    assert.equal(replay.state.goal.name,'West exit')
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
    assert.equal(await slot(),port)
    if(baseline){
      await enter('#reviewOrders')
      await enter('[data-patrol=explore]')
    }else await enter('#previewFree')
    assert.ok(await p.isVisible('#patrolBoard[data-preview=explore] [data-patrol=explore][aria-pressed=true]:focus'))
    assert.ok(await p.isVisible('#areaWest[aria-pressed=true]'))
    assert.ok(await p.isVisible('#areaLinden[aria-pressed=false]'))
    run.preview=await p.innerText('#patrolBrief')
    assert.match(run.preview,/West Sound.*338° ordered\. No pickup assigned\. West exit selected\./s)
    assert.equal(await p.innerText('#sailPatrol'),'Sail on free patrol')
    assert.equal(await slot(),port)
    for(const area of ['Linden','West']){
      await enter('#area'+area)
      const estimate=run[area]=await p.innerText('#returnEstimate')
      assert.match(estimate,area==='West'?/Direct return.*21–25 min.*25–30 min/s:/Via Linden.*21–25 min.*29–33 min/s)
      assert.match(estimate,/Via West Pier \(338°\).*23–29 min.*26–30 min/s)
      assert.equal(await p.innerText('#returnEstimate thead .chosenExit'),area==='West'?'West exit':'East exit')
      assert.equal(await slot(),port)
      await shot(area==='West'?'board':'linden')
      const context=run[area+'Context']=await p.innerText('#patrolContext')
      assert.match(context,/400 m/)
      assert.match(context,/06:20 UTC/)
      if(!baseline){
        assert.ok(context.includes('Deliver to Faslane for one assist.'),context)
        assert.ok(context.includes(area==='West'
          ?'At 9 kn · In range 06:07:50–06:10:05 UTC'
          :'At 9 kn · This course misses West Pier'),context)
      }
      assert.ok(await p.evaluate(()=>['#returnEstimate','#sailPatrol','#patrolContext'].every(selector=>{
        const el=document.querySelector(selector),r=el.getBoundingClientRect()
        return el.scrollWidth<=el.clientWidth+1&&[r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
      })))
    }
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    assert.deepEqual((await read()).helm,[338,9,38])

    const departure=await slot()
    await advance(512)
    assert.equal(await slot(),departure)
    run.approach=await read()
    assert.equal(run.approach.rate,32)
    assert.deepEqual(run.approach.helm,[338,9,38])
    await shot('approach')
    await orders('offer',true)
    assert.match(run.offer,/West Pier · In range/)
    assert.match(run.offer,/one free patrol assist/)
    assert.equal(run.approach.task,'West Pier · Optional supplies\nOrders while within 400 m')
    assert.match(run.offer,/400\s*m/)
    assert.match(run.offer,/06:20 UTC/)
    if(take)await enter(button)
    else await press('Escape')
    assert.ok(!await p.isVisible('#patrolDesk'))
    run.decision=await read()
    assert.deepEqual({...run.decision,task:run.approach.task},run.approach)
    assert.equal(/supplies aboard/i.test(run.decision.task),take)
    const {state,inputs}=await checkpoint()
    run.distance=Math.hypot(state.x+1000,state.y-2500)
    assert.ok(run.distance<=400)
    run.inputs=inputs
    assert.deepEqual(inputs.filter(row=>row[1]==='takeSupplies'),take?[[512,'takeSupplies',null]]:[])
    assert.equal(state.battle.career.pickup?.at??null,take?512:null)
    assert.equal(state.battle.career.freePier,true)
    await shot('resumed')
    await orders('restored',!take)
    await press('Escape')
    await setHelm('heading',333)
    await advance(1216)
    await orders('closed',false)
    await press('Escape')
    // Stop inside West exit for the 210-second hold.
    await advance(1568)
    await setHelm('speed',0)
    await advance('port')
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    assert.match(run.returned,take?/supplies delivered/i:/West Sound patrol complete/)
    const saved=decode(await slot())
    assert.ok(saved.inPort)
    assert.equal(saved.career.mission,'explore')
    assert.deepEqual(saved.career.portReport,first.portReport)
    run.result=saved.career.secondReport
    run.ledger=serviceLedger(saved.career)
    assert.equal(run.result.collectedAt,take?512:null)
    assert.equal(run.result.time,1765)
    assert.equal(run.ledger.assigned,0)
    assert.equal(run.ledger.completed,0)
    assert.equal(run.ledger.assisted,Number(take))
    assert.equal(run.ledger.followupAssists,0)
    const settled=await slot()
    for(let visit=0;visit<2;visit++){
      if(visit){
        await p.reload()
        await p.clock.fastForward(100)
        await enter('#continueCareer')
      }
      await enter('#serviceRecord')
      const record=await p.innerText('#captainReview')
      if(!visit)run.record=record
      else assert.equal(record,run.record)
      assert.equal(await p.getAttribute('#reviewTotals','data-assisted'),String(Number(take)))
      assert.equal(await p.getAttribute('#reviewTotals','data-assigned'),'0')
      assert.equal(await slot(),settled)
      const outcome=p.locator('#captainReview .reviewLedger section:last-child .reviewTimes + p')
      assert.equal(await outcome.innerText(),take
        ?'06:08:32 · Sable took supplies from West Pier on free patrol. Delivered to Faslane on return. One assist credited.'
        :'West Sound · No pickup assigned. Optional pickup closed at 06:20 UTC. Sable did not collect the supplies at West Pier.')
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
    const [skipped,taken]=await Promise.all([play(...size,'bypass'),play(...size,'take')])
    assert.deepEqual(skipped.approach,taken.approach)
    assert.equal(skipped.offer,taken.offer)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
