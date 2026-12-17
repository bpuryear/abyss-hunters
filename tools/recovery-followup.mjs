// npm run build && npm run offline && OUT=/tmp/recovery-followup node tools/recovery-followup.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'
import {serviceLedger} from '../captain-review.js'

const out=process.env.OUT||'results/recovery-followup'
const fixture=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json','utf8'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const port=fixture.slots[fixture.startSlot]
const first=decode(port).career
assert.equal(first.name,'Reid')
assert.equal(first.portReport.responder,'Lark')
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sha256:createHash('sha256').update(body).digest('hex'),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale,route){
  const take=route==='take',direct=route==='direct'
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
    assert.equal(await p.isVisible(button),available,run[stage])
  }
  async function setHelm(key,value){
    await enter('#'+key+'Edit')
    await press(value>180?'End':'Home')
    if(value===108)for(let i=0;i<3;i++)await press('PageUp')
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
    assert.equal(career.mission,'recovery')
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
    await enter('#reviewOrders')
    await enter('[data-patrol=recovery]')
    await enter('#approachCourse')
    await shot('board')
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    assert.deepEqual((await read()).helm,[323,9,38])
    await advance(576)
    await setHelm('speed',0)
    await advance(608)
    run.recovered=await read()
    await orders('followup',false)
    assert.match(run.followup,/West Pier · 523 m away/)
    assert.match(run.followup,/400\sm of West Pier by 06:20 UTC/)
    await press('Escape')
    await checkpoint()
    run.fork=createHash('sha256').update(await slot()).digest('hex')
    if(direct){
      await setHelm('heading',344)
      await setHelm('speed',9)
    }else{
      await setHelm('heading',108)
      await setHelm('speed',9)
      await advance(768)
      const {state:s}=await checkpoint()
      run.distance=Math.hypot(s.x+1000,s.y-2500)
      assert.ok(run.distance<=400)
      assert.equal(s.battle.career.pickup.at,590)
      run.approach=await read()
      await orders('offer',true)
      assert.match(run.offer,/West Pier · In range/)
      assert.match(run.offer,/Deliver to Faslane for one West Pier assist/)
      assert.doesNotMatch(run.approach.task,/Open Orders/)
      assert.match(run.offer,/Take pier supplies/i)
      if(take)await p.click(button)
      else await press('Escape')
      assert.ok(!await p.isVisible('#patrolDesk'))
      run.decision=await read()
      assert.deepEqual({...run.decision,task:run.approach.task},run.approach)
      assert.equal(/Recorder \+ supplies aboard/i.test(run.decision.task),take)
      const {state,inputs}=await checkpoint()
      run.inputs=inputs
      assert.deepEqual(inputs.filter(row=>row[1]==='takeSupplies'),take?[[768,'takeSupplies',null]]:[])
      assert.equal(state.battle.career.pickup.at,590)
      assert.equal(state.battle.career.suppliesAt,take?768:undefined)
      await shot('resumed')
      await orders('restored',!take)
      await press('Escape')
      await setHelm('heading',334)
    }
    await advance(1216)
    await orders('closed',false)
    await press('Escape')
    await advance('port')
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    assert.match(run.returned,take?/Weather recorder and pier supplies delivered/:/Weather recorder delivered/)
    const saved=decode(await slot())
    assert.ok(saved.inPort)
    assert.deepEqual(saved.career.portReport,first.portReport)
    run.result=saved.career.secondReport
    run.ledger=serviceLedger(saved.career)
    assert.equal(run.result.collectedAt,590)
    assert.equal(run.result.suppliesAt,take?768:undefined)
    assert.equal(run.result.time,direct?1677:1868)
    assert.equal(run.ledger.assigned,1)
    assert.equal(run.ledger.completed,1)
    assert.equal(run.ledger.assisted,0)
    assert.equal(run.ledger.followupAssists,Number(take))
    assert.equal(run.returned.includes('West Pier assist'),take)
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
      assert.equal(await p.getAttribute('#reviewTotals','data-followups'),String(Number(take)))
      assert.equal(record.includes('West Pier assists'),take)
      assert.equal(await slot(),settled)
      if(visit)await shot('record')
    }
    console.log(id,run.result,run.ledger.followupAssists)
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
    const direct=await play(...size,'direct')
    assert.equal(skipped.fork,taken.fork)
    assert.equal(direct.fork,taken.fork)
    assert.deepEqual(direct.recovered,taken.recovered)
    assert.equal(taken.result.time-direct.result.time,191)
    assert.deepEqual(skipped.approach,taken.approach)
    assert.equal(skipped.offer,taken.offer)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
