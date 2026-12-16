// BUILD=/tmp/campaign-before.html OUT=/tmp/theatre-before node tools/theatre-debrief.mjs --baseline
// BUILD=dist/Abyss.html OUT=results/theatre-debrief node tools/theatre-debrief.mjs
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {clock} from '../operations.js'
import {sortie,step} from '../sim.js'
import {newTheatre,nextDay,validFleet} from '../breakwater.js'
import {advanceVoyage,watchReport} from '../voyage.js'
import {savePatrol,loadPatrol} from '../save.js'
import assert from 'node:assert/strict'

function fixture(name){
  const tender=name!=='loss'
  let board=newTheatre()
  if(tender){
    board=newTheatre(1943,0)
    if(name==='victory'){
      board.turn=3
      board.fleet=[0,2,2,0]
      board.journal=[1,2].map(job=>({job,time:180,won:true}))
      board=nextDay(nextDay(board,null),null)
    }
    board.voyage={job:0,route:null,elapsed:0}
    advanceVoyage(board,10000)
    board.voyage.route='tender'
    advanceVoyage(board,10000)
  }else board=nextDay(nextDay(board,null),null)
  assert.ok(validFleet(board))
  const state=sortie(board,0)
  if(tender){
    // As in traffic.test.js, set the completed objective and isolate the final hold.
    while(state.time<95&&!state.result)step(state)
    state.battle.secured=state.time
    state.contacts[0].loss=2
    state.battle.ammo-=2
    state.repairs--
    Object.assign(state,{x:state.goal.x,y:state.goal.y,speed:0,targetSpeed:0})
  }
  const probe=structuredClone(state)
  while(!probe.result)step(probe)
  while(state.time<probe.time-1)step(state)
  assert.equal(state.result,null)
  const key='abyss.breakwater.1'+(tender?'.0':'')
  const slots={[key]:JSON.stringify(board),options:JSON.stringify({scale:120})}
  const db={getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}
  assert.ok(savePatrol(state,db))
  const end=loadPatrol(db).state
  assert.deepEqual(end,state)
  step(end)
  assert.equal(end.result,tender?'win':'loss')
  const next=nextDay(board,end)
  assert.ok(validFleet(next))
  assert.equal(next.result,name==='tender'?null:end.result)
  return {name,end,slots,key,next}
}

const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',out=process.env.OUT||'results/theatre-debrief'
await mkdir(out,{recursive:true})
const cases=['tender','loss','victory'].map(fixture)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const {name,end,slots,key,next} of cases){
    const run={name,key,time:clock(end.time),reason:end.reason,next}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width:960,height:600},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const focus=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id||document.activeElement.tagName)
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    await p.locator('#home [data-act=resume]').press('Enter')
    await p.waitForSelector('#panel[open] #reason:visible')
    const panel=p.locator('#panel')
    const result=run.result=await panel.evaluate(el=>({
      title:el.querySelector('h2').innerText,screen:el.dataset.screen,reason:el.querySelector('#reason').innerText,
      confirmed:el.querySelector('#confirmed')?.innerText,summary:el.querySelector('details summary')?.innerText,
      actions:[...el.querySelectorAll('button')].map(b=>b.dataset.act),
      overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight],text:el.innerText
    }))
    result.focus=await focus()
    await shot('result')
    console.log(name,run.time,result.screen,result.focus,result.overflow,result.actions)
    assert.equal(result.reason,end.reason)
    const after=await storage()
    const history=JSON.parse(after.history)
    assert.equal(history.length,1)
    assert.equal(history[0].time,end.time)
    assert.equal(history[0].win,end.result==='win')
    assert.deepEqual(JSON.parse(after[key]),next)
    assert.deepEqual(after,{...before,history:after.history,[key]:after[key]})
    if(result.screen!=='campaignResult'||result.focus!=='panelTitle'||!result.confirmed||!result.summary)
      report.losses.push(name+' missing named debrief, neutral focus or review')
    if(result.overflow.some(Boolean))report.losses.push(name+' result overflows')
    const back=panel.locator('[data-act=theatre]')
    if(!baseline){
      assert.match(result.summary,/Review/i)
      assert.ok(result.text.includes(run.time+' · 1 day'))
      assert.ok(result.text.includes('Day '+end.battle.c.turn))
      assert.ok(result.confirmed.includes(next.fleet.slice(0,3).filter(v=>v===2).length+' of 3 complete'))
      assert.ok(result.text.includes(next.reason||next.report))
      assert.match(result.confirmed,/Confirmed/i)
      assert.equal(result.actions.includes('resetTheatre'),!!next.result)
      if(name!=='loss'){
        assert.ok(result.text.includes(clock(end.battle.c.voyage.elapsed)))
        assert.match(result.confirmed,/Tender return/)
        assert.ok(result.confirmed.includes(next.ammo+' torpedoes · '+next.repairs+' kits'))
        if(next.result)assert.match(result.confirmed,/Won/)
        else{
          assert.ok(result.confirmed.includes(next.turn+' / 5'))
          assert.ok(end.battle.own.water>0)
        }
        assert.ok(!next.systems)
      }else assert.match(result.confirmed,/Lost/)
      assert.equal(result.focus,'panelTitle')
      await press('Enter')
      assert.equal(await focus(),'panelTitle')
      run.tabs=[]
      for(let i=0;i<=result.actions.length;i++){
        await press('Tab')
        run.tabs.push(await focus())
      }
      assert.deepEqual(run.tabs,[...result.actions,'SUMMARY'])
      const review=panel.locator('details').first()
      await press('Enter')
      assert.ok(await review.evaluate(el=>el.open))
      run.review=await review.innerText()
      if(name!=='loss')assert.ok(run.review.includes(watchReport(next)))
      assert.deepEqual(await review.locator('#passageLog div').allTextContents(),end.log.filter(line=>line!==end.reason))
      assert.ok(run.review.includes('Petrel'))
      await shot('review')
      await press('Enter')
      assert.ok(!await review.evaluate(el=>el.open))
      assert.deepEqual(await storage(),after)
      if(next.result){
        await panel.locator('[data-act=resetTheatre]').press('Enter')
        await p.waitForSelector('#panel [data-keep-board]')
        await press('Escape')
        await p.waitForSelector('#panel[data-screen=campaignResult] #reason')
        await shot('cancel')
        assert.equal(await focus(),'resetTheatre')
        assert.equal(await panel.innerText(),result.text)
        assert.deepEqual(await storage(),after)
      }
      for(let i=0;i<run.tabs.length&&await focus()!=='theatre';i++)await press('Shift+Tab')
      assert.equal(await focus(),'theatre')
    }
    await back.press('Enter')
    await p.waitForSelector('#panel[data-screen=breakwater]:visible')
    run.board=await panel.innerText()
    await shot('board')
    assert.ok(run.board.includes(next.reason||next.report))
    if(!baseline&&next.result){
      run.boardOverflow=await panel.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
      assert.deepEqual(run.boardOverflow,[0,0])
      const log=panel.locator('.daybook')
      assert.ok(!await log.evaluate(el=>el.open))
      assert.equal(await panel.locator('.met').count(),0)
      await log.locator('summary').press('Enter')
      assert.ok(await log.evaluate(el=>el.open))
      assert.equal(await log.locator('div').count(),next.journal.length)
      await press('Enter')
      assert.ok(!await log.evaluate(el=>el.open))
    }
    assert.deepEqual(await storage(),after)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
