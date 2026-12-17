// BUILD=dist/Abyss.html OUT=results/captain-transfer node tools/captain-transfer.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {loadCaptain,captainKey} from '../captain-save.js'

const seed=Number(process.env.SCENARIO_SEED??7)
const at=new Map([[7,451],[8,447],[10,457]]).get(seed)
assert.ok(at)
const out=process.env.OUT||'results/captain-transfer',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1440,height:900},url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={seed,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  steps:[],errors:[],passed:false}
try{
  const p=await browser.newPage({viewport,offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  async function read(){
    return p.evaluate(()=>{
      const q=s=>document.querySelector(s),clock=q('#clock').innerText
      const [m,s]=clock.split(':').map(Number)
      return {clock,time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
        helm:['heading','speed','depth'].map(k=>+q('#'+k).value),task:q('#patrolTaskNow').innerText}
    })
  }
  async function inspect(stage){
    await enter('#patrolTaskNow')
    const state=await read()
    state.orders=await p.innerText('#orderDetails')
    report.steps.push({stage,...state})
    await shot(stage)
    console.log(stage,state)
    assert.ok(state.paused)
    assert.deepEqual(state.helm,[22,9,38])
    await press('Escape')
    return state
  }
  async function history(stage){
    await press('k')
    await p.waitForSelector('#watchHistory:visible')
    await press('/')
    await p.locator('#reportSearch').fill('Morrow')
    const rows=await p.locator('#allLog [data-time]:visible').evaluateAll(nodes=>
      nodes.map(el=>({time:Number(el.dataset.time),line:el.innerText})))
    report[stage]=rows
    console.log(stage,rows)
    await shot(stage)
    await press('Escape')
    await press('Escape')
    assert.equal(rows.filter(r=>r.time===at&&/passengers transferred to Sable/i.test(r.line)).length,1)
    return rows
  }
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await enter('#newCareer')
  await p.fill('#captainName','Sam Reid')
  if(seed!==7){
    await enter('#campaignAdvanced summary')
    await p.selectOption('#scenarioSeed',String(seed))
  }
  await enter('#choosePatrol')
  await enter('[data-patrol=ferry]')
  await enter('#sailPatrol')
  await p.waitForSelector('#game.patrolShell #map:visible')
  const departure=await slot()
  await enter('#headingEdit')
  const heading=+await p.inputValue('#heading')
  for(let i=heading;i>22;i--)await press('ArrowLeft')
  await press('Escape')
  const first=await inspect('outbound')
  assert.equal(first.time,0)
  assert.match(first.orders,/Reach Morrow/i)
  // Advance in whole simulation seconds. Recheck after any automatic stop.
  async function advanceTo(time){
    for(let i=0;i<80;i++){
      const s=await read()
      if(s.time===time){
        if(!s.paused)await press('Space')
        return
      }
      assert.ok(s.time<time)
      const wanted=time-s.time>=32?32:1
      for(let j=0;j<6&&(await read()).rate!==wanted;j++)await press('t')
      if((await read()).paused)await press('Space')
      await tick(1000)
    }
    throw Error('Patrol stalled at '+await p.innerText('#clock'))
  }
  await advanceTo(at-1)
  const near=await inspect('approach')
  assert.match(near.orders,/Reach Morrow/i)
  await advanceTo(at)
  const aboard=await inspect('transfer')
  assert.match(aboard.orders,/Passengers aboard/i)
  const rows=await history('watch')
  assert.equal(await slot(),departure)
  await press('Escape')
  await enter('[data-act=saveCaptain]')
  await p.getByText('Patrol saved',{exact:true}).waitFor()
  await shot('saved')
  const raw=await slot()
  const {career,replay}=loadCaptain({getItem:k=>k===captainKey?raw:null})
  report.career=career
  report.ferry=replay.state.battle.career.ferry
  assert.equal(career.name,'Sam Reid')
  assert.equal(career.seed,seed)
  assert.equal(career.calendar,new Date(Date.UTC(1984,5,18,6,0,at)).toISOString().replace('.000Z','Z'))
  assert.equal(rows.some(r=>/Lark keeps her sailing/.test(r.line)),seed!==8)
  assert.equal(rows.some(r=>/Lark remains unavailable/.test(r.line)),seed===8)
  assert.equal(career.mission,'ferry')
  assert.equal(report.ferry.responder,'Sable')
  assert.equal(report.ferry.at,at)
  await p.reload()
  await tick(100)
  await enter('#continueCareer')
  await p.waitForSelector('#game.patrolShell #map:visible')
  assert.deepEqual(await inspect('restored'),aboard)
  assert.deepEqual(await history('restored-watch'),rows)
  assert.equal(await slot(),raw)
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
