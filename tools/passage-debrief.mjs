// BUILD=/tmp/passage-before.html OUT=/tmp/passage-old node tools/passage-debrief.mjs --baseline
// OUT=results/passage-debrief node tools/passage-debrief.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {create,step,nextPatrol,order,rendezvous} from '../sim.js'
import {decodeDock,savePatrol} from '../save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/passage-debrief'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
// Glass Tide: save.test.js arrival and a missed 45-minute window.
const glass=create(1746340732)
Object.assign(glass,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,goal:{...rendezvous}})
const dock=structuredClone(glass)
step(dock)
assert.ok(decodeDock(JSON.stringify(dock)))
const late=create(glass.seed)
late.time=late.deadline-1
// Sound Passage: follow passage.test.js for both buoys, or miss the first.
// Replay the same route and stop one tick before the simulated conclusion.
function passage(win,until=2100){
  const s=nextPatrol(dock,win?'yard':'rush')
  while(!s.result&&s.time<until){
    const phase=s.phase
    order(s,'depth',20)
    if(win){
      order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
      order(s,'speed',20)
    }
    while(!s.result&&s.phase===phase&&s.time<until){
      if(win&&phase!=='escort'&&s.targetSpeed===20&&Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=1100)order(s,'speed',10)
      step(s)
    }
  }
  return s
}
const near=win=>passage(win,passage(win).time-1)
// #102 · The last second of the West check coincides with Orla's arrival.
function tie(){
  const s=nextPatrol(dock,'yard')
  order(s,'depth',20)
  order(s,'speed',0)
  while(!s.result&&s.time<247)step(s)
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  order(s,'speed',20)
  while(!s.result&&Math.hypot(s.x-s.goal.x,s.y-s.goal.y)>1100)step(s)
  order(s,'speed',10)
  while(!s.result&&s.time<s.operation.gates[0].by-1)step(s)
  assert.equal(s.operation.seconds,59)
  return s
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [name,state,action] of [
    ['glass-win',glass,'debriefDock'],['glass-loss',late,'resumePassage'],
    ['sound-win',near(true),'replay'],['sound-loss',near(false),'dock'],
    ['tie-loss',tie(),'dock']
  ]){
    const end=structuredClone(state)
    step(end)
    assert.equal(end.result,name.split('-')[1])
    const slots=state.operation?{'abyss.dock.1':JSON.stringify(dock)}:{}
    const small=!baseline&&end.result==='loss'
    if(small)slots.options=JSON.stringify({scale:120})
    const db={getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}
    assert.ok(savePatrol(create(1987),db)&&savePatrol(state,db))
    const run={name,action,from:clock(state.time),to:clock(end.time),reason:end.reason}
    report.runs.push(run)
    const p=await browser.newPage({viewport:small?{width:960,height:600}:{width:1280,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
    const button=id=>p.locator('#panel [data-act='+id+']:visible')
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    await p.locator('#home [data-act=resume]').press('Enter')
    await p.waitForSelector('#panel[open] #reason:visible')
    run.result=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel),panel=q('#panel'),f=document.activeElement
      return {title:q('#panel h2').innerText,screen:panel.dataset.screen,focus:f.id||f.dataset.act||f.tagName,
        reason:q('#reason').innerText,confirmed:q('#confirmed')?.innerText,
        summary:q('#panel details summary')?.innerText,actions:[...panel.querySelectorAll('button')].map(b=>b.dataset.act)}
    })
    await shot('result')
    const s=run.result
    console.log(name,run.from,run.to,s.screen,s.focus,s.actions)
    assert.equal(s.reason,end.reason)
    const after=await storage()
    const history=JSON.parse(after.history)
    assert.equal(history.length,1)
    assert.equal(history[0].time,end.time)
    assert.equal(history[0].win,end.result==='win')
    if(name==='glass-win')assert.ok(decodeDock(after['abyss.dock.1']))
    assert.deepEqual(after,{...before,history:after.history,...(name==='glass-win'?{'abyss.dock.1':after['abyss.dock.1']}:{})})
    if(s.screen!=='passageResult'||s.focus!=='panelTitle'||!s.confirmed||!s.summary)report.losses.push(name+' missing named debrief, neutral focus or review')
    if(!baseline){
      for(const id of ['home','replay',action])assert.ok(s.actions.includes(id),name+' '+id)
      assert.equal(s.actions.includes('resumePassage'),end.result==='loss')
      run.overflow=await p.locator('#panel').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
      assert.deepEqual(run.overflow,[0,0])
      if(end.result==='loss')assert.equal(s.actions[0],state.operation?'dock':'replay')
      if(state.operation)assert.match(s.confirmed,end.operation.leg===2?/Required per buoy/:/West check/)
      if(name==='tie-loss'){
        assert.match(s.reason,/Orla arrived at West buoy/)
        assert.match(s.confirmed,/59 of 60 s/)
        assert.equal(run.to,'12:19')
        assert.ok(!await p.locator('#panel details').evaluate(el=>el.open))
      }
      assert.match(s.summary,/Review/i)
      assert.ok(s.confirmed.includes(state.operation?(end.result==='win'?'Escorted':'No escort'):(end.result==='win'?'Delivered':'Unrecovered')))
      run.tabOrder=[]
      for(let i=0;i<=s.actions.length;i++){
        await press('Tab')
        run.tabOrder.push(await p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.tagName))
      }
      assert.deepEqual(run.tabOrder,[...s.actions,'SUMMARY'])
      const summary=p.locator('#panel details summary').first()
      await press('Enter')
      assert.ok(await summary.evaluate(el=>el.parentElement.open))
      run.review=await summary.evaluate(el=>el.parentElement.innerText)
      const reports=await p.locator('#passageLog div').allTextContents()
      assert.ok(reports.length)
      assert.deepEqual(reports,end.log.filter(message=>message!==end.reason))
      await shot('review')
      await press('Enter')
      assert.ok(!await summary.evaluate(el=>el.parentElement.open))
      assert.deepEqual(await storage(),after)
    }
    if(!baseline||s.actions.includes(action)){
      await button(action).press('Enter')
      if(action==='dock'||action==='debriefDock'){
        await p.waitForSelector('#panel[data-screen=soundPassage] #confirmService:visible')
        assert.equal(await p.innerText('#panelTitle'),'Sound Passage')
      }else{
        await p.waitForSelector('#panel',{state:'hidden'})
        run.returned=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,
          mission:document.querySelector('#mission').innerText,paused:!!document.querySelector('[data-act=pause].active')}))
        assert.equal(run.returned.mission,state.operation?'Sound Passage':'Glass Tide')
        if(action==='resumePassage')assert.ok(run.returned.paused&&run.returned.clock.startsWith(run.from))
        else assert.ok(run.returned.clock.startsWith('00:'))
      }
      await shot(action)
      assert.deepEqual(await storage(),after)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
