// BUILD=dist/Abyss.html OUT=results/captain-preview node tools/captain-preview.mjs [--cargo|--survey] [--baseline]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'

import {prepareDeparture} from '../captain-flow.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/captain-preview',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {runs}=JSON.parse(await readFile(new URL('../docs/evidence/captain-credit/report.json',import.meta.url)))
const port=runs.find(r=>r.id==='A').raw,url='http://localhost/play'
const survey=process.argv.includes('--survey')
const baseline=process.argv.includes('--baseline')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}

// Check the rendered hint, including wrapped lines, before entering the patrol.
function hintBounds(el){
  const range=document.createRange()
  range.selectNodeContents(el)
  const rects=[...range.getClientRects()].filter(r=>r.width>0) // Newline creates a zero-width rect.
  return {hint:el.innerText,lines:rects.length,visible:el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    rects.length>0&&rects.every(r=>r.width&&r.height&&r.top>=0&&r.left>=0&&r.right<=innerWidth&&
      r.bottom<=Math.min(innerHeight,document.querySelector('#home footer').getBoundingClientRect().top))}
}

// Play both histories from the same return and save through the normal journal.
async function assignmentPairs(){
  const source=survey?'morrow-history':'service-ledger'
  const evidence=JSON.parse(await readFile(new URL('../docs/evidence/'+source+'/report.json',import.meta.url)))
  const first=survey?evidence.port:evidence.cases.find(x=>x.id==='B').first
  const career=nextCaptain(loadCaptain({getItem:()=>first}).career,survey?'survey':'onward')
  const stop=survey?480:500
  const pairs=[1799,1800,2099,2100].map(time=>({time}))
  for(const history of ['A','B']){
    const {state,inputs}=prepareDeparture(career,survey)
    let raw=null
    const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
    function act(key,value){
      order(state,key,value)
      record(inputs,state,key,value)
    }
    if(history==='A')act('speed',0)
    else if(!survey)act('heading',22)
    for(const pair of pairs){
      while(state.time<pair.time&&!state.result){
        if(history==='B'&&state.time===stop)act('speed',0)
        step(state)
        respond(state)
      }
      assert.equal(state.time,pair.time)
      assert.ok(saveCaptain(career,state,inputs,raw,store).ok)
      const {career:saved,replay}=loadCaptain(store)
      const at=replay.state.battle.career[survey?'survey':'pickup'].at??null
      assert.equal(at,history==='A'?null:survey?549:447)
      assert.equal(replay.state.goal.name,'East exit')
      pair[history]={raw,saved,history,at}
    }
  }
  for(const {A,B} of pairs)assert.deepEqual(A.saved,B.saved)
  return pairs
}

async function checkAssignment({width,height,scale,assignment,p,slot,chart,shot,enter}){
  const {time,A,B}=assignment,closed=time>=1800&&time<2100
  const elapsed=new Date(time*1000).toISOString().slice(14,19)
  const date='19 June 1984 at 06:'+elapsed+' UTC'
  const peer=await p.context().newPage()
  await peer.route('**/*',r=>r.fulfill({body:'<title>Other tab</title>',contentType:'text/html'}))
  await peer.goto(url)
  const preview=()=>p.locator('#menuHint:visible').evaluate(hintBounds)
  let prior
  for(const [from,to] of [[A,B],[B,A]]){
    if(prior)await p.reload()
    await p.clock.fastForward(100)
    assert.equal(await slot(),from.raw)
    await p.locator('#continueCareer').focus()
    const before=await preview()
    if(prior)assert.equal(before.hint,prior.hint)
    // Even identical baseline hints must be inspected after the storage event.
    await p.evaluate(key=>{
      window.changed=new Promise(resolve=>window.addEventListener('storage',e=>resolve(e.key===key),{once:true}))
    },captainKey)
    await peer.evaluate(([key,v])=>localStorage.setItem(key,v),[captainKey,to.raw])
    assert.ok(await p.evaluate(()=>window.changed))
    const after=await preview(),{history,raw}=to
    await shot(history+'-title')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'continueCareer')
    assert.equal(await slot(),raw)
    assert.ok(before.visible&&after.visible)
    assert.equal(before.hint===after.hint,baseline&&closed)
    const outcome=survey?(history==='A'?'Survey expired':'Weather report sent'):
      history==='A'?'Transfer missed':'Island mail aboard'
    assert.ok(after.hint.includes(date),after.hint)
    assert.match(after.hint,/East exit selected.*Chart paused$/)
    if(!baseline||!closed)assert.ok(after.hint.includes(outcome))
    if(closed){
      const wait=baseline?(time===1800?'05:00':'00:01'):(time===1800?'5m':'1s')
      assert.ok(after.hint.includes('Use West or wait '+wait+' · Chart paused'))
    }
    else assert.doesNotMatch(after.hint,/closed|wait/i)
    await p.keyboard.press('Enter')
    const restored=await chart()
    restored.task=await p.innerText('#patrolTaskNow')
    await shot(history+'-chart')
    await enter('#patrolTaskNow')
    await enter('#patrolDesk [data-act=brief]')
    restored.orders=await p.innerText('.briefBody:visible')
    await shot(history+'-orders')
    const {state,inputs}=loadCaptain({getItem:()=>raw}).replay
    const run={width,height,scale,time,history,raw,inputs,[survey?'reportedAt':'collectedAt']:to.at,
      before:before.hint,...after,restored}
    report.runs.push(run)
    console.log(width,time,history,after,restored)
    assert.equal(restored.clock,elapsed)
    assert.ok(restored.paused)
    assert.ok(restored.goal.includes('East exit'))
    assert.deepEqual(restored.helm,[state.targetHeading,state.targetSpeed,state.targetDepth])
    assert.ok(restored.task.includes(closed?'East exit closed':outcome))
    assert.ok(restored.orders.includes(outcome)&&restored.orders.includes(date))
    assert.equal(await slot(),raw)
    prior=after
  }
}

async function pair(width,height,scale,mission,assignment){
  const first=mission==='free',id=width+'-'+mission
  const context=await browser.newContext({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},...(first?[]:[{name:captainKey,value:assignment?.A.raw??port}])]}
  ]}})
  const p=await context.newPage()
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:91})
  async function chart(){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(100)
    return p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      goal:document.querySelector('#rangeGoal').innerText,
      helm:['heading','speed','depth'].map(k=>+document.getElementById(k).value)
    }))
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(assignment)return await checkAssignment({width,height,scale,assignment,p,slot,chart,shot,enter})
    if(first){
      await enter('#newCareer')
      await p.fill('#captainName','Sam Reid')
      await enter('#choosePatrol')
    }else{
      await enter('#continueCareer')
      await enter('#reviewOrders')
    }
    await enter('[data-patrol='+mission+']')
    await enter('#sailPatrol')
    await chart()
    await press('Space')
    for(let i=0;i<5;i++)await p.clock.fastForward(1000)
    await press('Space')
    let west,westRaw
    for(const side of ['West','East']){
      if(side==='East'){
        await press('q')
        assert.equal(await p.innerText('[data-act=confirmPassage]'),'Select East exit')
        await enter('[data-act=confirmPassage]')
      }
      const before=await chart()
      await press('Escape')
      await enter('[data-act=saveCaptain]')
      await p.getByText('Patrol saved',{exact:true}).waitFor()
      const raw=await slot()
      const {career,replay}=loadCaptain({getItem:k=>k===captainKey?raw:null})
      assert.equal(career.mission,mission)
      assert.equal(replay.state.goal.name,side+' exit')
      assert.equal(replay.state.time,5)
      if(west){
        assert.deepEqual(career,west.career)
        assert.deepEqual(replay.inputs,[...west.inputs,[5,'selectExit',null]])
        assert.deepEqual(before.helm,west.restored.helm)
      }
      await p.reload()
      await p.clock.fastForward(100)
      assert.equal(await slot(),raw)
      const button=p.locator('#continueCareer')
      await button.focus()
      const preview=await p.locator('#menuHint:visible').evaluate(hintBounds)
      await shot(side+'-title')
      assert.equal(await slot(),raw)
      if(!baseline&&west){
        // Keep the title focused while another tab changes the selected route.
        const peer=await p.context().newPage()
        await peer.route('**/*',r=>r.fulfill({body:'<title>Other tab</title>',contentType:'text/html'}))
        await peer.goto(url)
        for(const [value,hint] of [[westRaw,west.hint],[raw,preview.hint]]){
          await peer.evaluate(([key,v])=>localStorage.setItem(key,v),[captainKey,value])
          await p.waitForFunction(text=>document.querySelector('#menuHint').innerText===text,hint,{polling:100,timeout:5000})
          assert.equal(await slot(),value)
          assert.equal(await p.evaluate(()=>document.activeElement.id),'continueCareer')
        }
        await peer.close()
        preview.liveUpdate=true
      }
      await button.press('Enter')
      const restored=await chart()
      await shot(side+'-chart')
      const run={width,height,scale,mission,side,career,inputs:replay.inputs,...preview,restored}
      report.runs.push(run)
      console.log(id,side,preview,restored)
      assert.equal(await slot(),raw)
      assert.deepEqual(restored,before)
      assert.equal(restored.clock,'00:05')
      assert.ok(restored.paused)
      assert.ok(restored.goal.includes(side+' exit'))
      assert.ok(preview.visible)
      assert.ok(preview.hint.includes('Commander Sam Reid · HMS Sable · Free patrol'))
      assert.ok(preview.hint.includes((first?'18':'19')+' June 1984 at 06:00:05 UTC'))
      assert.equal(preview.hint.split('Free patrol').length,2)
      assert.equal(preview.hint.includes('Chart paused'),!baseline)
      assert.equal(preview.hint.includes(side+' exit selected'),!baseline)
      assert.ok(!preview.hint.includes(side==='West'?'East exit':'West exit'))
      if(west)assert.equal(preview.hint===west.hint,baseline)
      else {west=run;westRaw=raw}
    }
  }catch(e){
    await shot('failure')
    throw e
  }finally{await context.close()}
}
try{
  if(survey||process.argv.includes('--cargo')){
    for(const assignment of await assignmentPairs()){
      const id=(survey?'survey-':'mail-')+assignment.time
      await pair(1440,900,120,id,assignment)
      await pair(1920,1080,100,id,assignment)
    }
  }else for(const mission of ['free','explore']){
    await pair(1440,900,120,mission)
    await pair(1920,1080,100,mission)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
