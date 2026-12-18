// #397 #60 #385 #102 #389. Compare compact Watch against live crew decisions.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'

const {BUILD='dist/Abyss.html',OUT='results/watch-decision'}=process.env
const body=await readFile(BUILD),baseline=process.argv.includes('--baseline')
const hash=data=>createHash('sha256').update(data).digest('hex')
const withdraw=process.argv.includes('--withdraw')
const reid=withdraw||process.argv.includes('--reid')
const report={baseline,build:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
// Advance the archived flight through patch completion and the Sonar report.
async function huntJournals(){
  const storage={raw:(await readFile('docs/evidence/'+(reid?'patch-water':'flight-watch')+'/before.json','utf8')).trim(),
    getItem(){return this.raw},setItem(_,value){this.raw=value}}
  const {career,replay:{state,inputs}}=loadCaptain(storage)
  function save(){
    assert.ok(saveWar(career,[],state,inputs,storage.raw,storage).ok)
    return storage.raw
  }
  if(reid){
    assert.equal(state.time,143)
    assert.ok(order(state,'patch'))
    inputs.push([143,'patch',null])
    respond(state)
  }
  while(state.time<(reid?173:144)){
    assert.ok(!state.result)
    step(state)
    respond(state)
  }
  const before=save()
  if(reid){
    await writeFile(OUT+'/before.json',before+'\n')
    if(!withdraw)return {before}
  }
  record(inputs,state,'breakOff',null)
  assert.ok(order(state,'breakOff'))
  const expected=save()
  await writeFile(OUT+'/before.json',before+'\n')
  await writeFile(OUT+'/after.json',expected+'\n')
  return {before,expected}
}
const hunt=reid||process.argv.includes('--hunt')?await huntJournals():null
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
report.browser=browser.version()

function measure(){
  const find=selector=>document.querySelector(selector)
  const rect=node=>{
    const {left,top,right,bottom}=node.getBoundingClientRect()
    return {left,top,right,bottom}
  }
  const panel=rect(find('#panel'))
  const box=node=>{
    const r=rect(node)
    return {...r,overlap:Math.max(0,Math.min(panel.right,r.right)-Math.max(panel.left,r.left))*
      Math.max(0,Math.min(panel.bottom,r.bottom)-Math.max(panel.top,r.top)),
      visible:node.checkVisibility({visibilityProperty:true,opacityProperty:true})&&
        r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.right>r.left&&r.bottom>r.top}
  }
  return {side:find('#watchHistory').dataset.side,time:+find('#logClock').value,
    panel,crew:box(find('#crewCall')),helm:box(find('#helm')),
    buttons:[...document.querySelectorAll('#crewCall button')].filter(b=>b.checkVisibility({visibilityProperty:true}))
      .map(b=>({label:b.innerText,...box(b)}))}
}
async function reviewHunt(p,state,row,paused,review){
  const {width,view}=row
  const name=[width,view,paused?'paused':'running'].join('-')
  const journal=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const pause='#top [data-act=pause]',watch='#top [data-act=watchHistory]'
  async function use(selector,pointer){
    const control=p.locator(selector+':visible')
    if(!pointer)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  if(!paused)await use(pause)
  await p.focus(watch)
  row.before=await state()
  assert.equal(row.before.exterior,view==='sea')
  assert.equal(row.before.paused,paused)
  assert.equal(row.before.clock,'02:53')
  assert.match(row.before.crew,/Hunt continues either way/)
  row.reviews=[]
  if(review)for(const manual of [false,true]){
    const pointer=manual===paused
    const check={manual,pointer}
    row.reviews.push(check)
    await use(watch,pointer)
    assert.equal((await state()).focus,'logClock')
    check.open=await p.evaluate(measure)
    assert.equal(check.open.time,173)
    if(manual)await use('[data-log-edge]',pointer)
    if(pointer){
      const point=await p.locator('#depthRecord svg').evaluate(svg=>{
        const {left,right}=svg.dataset
        const {x,y}=new DOMPoint(+left+(right-left)*172/173,svg.viewBox.baseVal.height/2).matrixTransform(svg.getScreenCTM())
        return {x,y}
      })
      await p.mouse.click(point.x,point.y)
    }else await p.locator('#logClock').press('ArrowLeft')
    await p.clock.fastForward(3000)
    const held=check.held=await p.evaluate(measure)
    console.log(name,manual,held.side,held.time,held.crew.overlap,held.helm.overlap)
    await p.screenshot({path:OUT+'/'+name+'-'+held.side+'.jpg',quality:90})
    assert.equal(held.time,172)
    assert.equal(held.side,manual?'right':'left')
    assert.equal(await p.innerText('#watchReading b'),'Review 02:52')
    assert.match(await p.innerText('#watchHistory header'),/SABLE.*02:53/s)
    assert.match(await p.innerText('#helm .helmIdentity span'),/Sable/i)
    assert.ok(await p.isVisible('#helm .helmIdentity span'))
    assert.match(await p.textContent('#watchDecision'),/End attacks this patrol/)
    assert.equal((await state()).clock,row.before.clock)
    assert.equal((await state()).crew,row.before.crew)
    for(const layout of [check.open,held]){
      assert.ok(layout.buttons.some(b=>/Break off · End attacks this patrol/i.test(b.label)))
      assert.ok(layout.buttons.some(b=>/Compare exits/i.test(b.label)))
      assert.ok(layout.helm.visible)
      assert.equal(layout.helm.overlap,0)
      for(const area of [layout.crew,...layout.buttons]){
        assert.ok(area.visible)
        if(withdraw||!baseline||layout.side!=='right')assert.equal(area.overlap,0)
      }
    }
    await p.keyboard.press('Escape')
    check.after=await state()
    assert.deepEqual(check.after,row.before)
    assert.equal(await journal(),hunt.before)
  }
  if(withdraw){
    const pointer=view==='chart',button='#crewCall [data-act=breakOff]'
    const shot=stage=>p.screenshot({path:OUT+'/'+name+'-'+stage+'.jpg',quality:90})
    if(review){
      await use('#crewCall [data-act=huntExits]',pointer)
      const keep='#passageReview [data-act=close]'
      assert.match(await p.innerText(keep),/Keep East/)
      assert.match(await p.innerText('#passageReview'),/Helicopter hunt/)
      await p.clock.fastForward(2000)
      // The dialog leaves the top layer before its close handler refreshes
      // the patrol clock and crew. Sample after that handler has run.
      await p.evaluate(()=>{
        const panel=document.querySelector('#panel')
        panel.closedForTest=new Promise(resolve=>panel.addEventListener('close',()=>resolve(),{once:true}))
      })
      await use(keep,pointer)
      await p.evaluate(()=>document.querySelector('#panel').closedForTest)
      row.kept=await state()
      if(!baseline)assert.equal(row.kept.focus,'huntExits')
      assert.equal(row.kept.clock,row.before.clock)
      assert.equal(row.kept.paused,paused)
      assert.equal(row.kept.crew,row.before.crew)
      assert.equal(await journal(),hunt.before)
      await shot('kept')
    }
    if(!baseline)assert.match(row.before.crew,/you steer/i)
    if(review&&!pointer&&!baseline){
      await p.keyboard.press('Shift+Tab')
      if((await state()).focus==='viewFlight')await p.keyboard.press('Shift+Tab')
      assert.equal((await state()).focus,'breakOff')
      await p.keyboard.press('Enter')
    }else await use(button,pointer)
    row.returned=await state()
    assert.match(row.returned.crew,/Hold fire until port.*Steer to East/i)
    assert.ok(!await p.isVisible(button))
    assert.equal(row.returned.clock,'02:53')
    if(review)await shot('ordered')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,hunt.expected)
    row.saved=hash(saved)
    const orders=raw=>{
      const {state:s}=loadCaptain({getItem:()=>raw}).replay
      return [s.goal.name,s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided,s.battle.waypoint]
    }
    row.orders=orders(saved)
    assert.deepEqual(row.orders,orders(hunt.before))
    await p.reload()
    await p.locator('#continueCareer').press('Enter')
    row.restored=await state()
    assert.ok(row.restored.paused)
    assert.equal(row.restored.clock,'02:53')
    assert.equal(row.restored.crew,row.returned.crew)
    assert.ok(!await p.isVisible(button))
    assert.equal(await journal(),saved)
    if(review){
      assert.equal(row.saved,report.runs.at(-2).saved)
      await shot('restored')
    }
    console.log(name,review,row.orders,row.kept?.focus)
    return
  }
  await p.clock.fastForward(1000)
  row.returned=await state()
  assert.equal(row.returned.clock,paused?'02:53':'02:54')
  assert.equal(row.returned.paused,paused)
  assert.match(row.returned.crew,/End attacks this patrol/)
  assert.equal(await journal(),hunt.before)
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const saved=await journal()
  row.saved=hash(saved)
  const {state:restored,inputs}=loadCaptain({getItem:()=>saved}).replay
  assert.equal(restored.time,paused?173:174)
  assert.deepEqual(inputs,loadCaptain({getItem:()=>hunt.before}).replay.inputs)
  if(review){
    const control=report.runs.at(-2)
    assert.deepEqual(row.returned,control.returned)
    assert.equal(row.saved,control.saved)
  }
}
async function run(width,height,scale,fixture,views=['chart','sea'],paused,review){
  const raw=hunt?.before??(await readFile('docs/evidence/incoming-watch/'+fixture+'.json','utf8')).trim()
  const origin='http://localhost',url=origin+'/play',options={scale,muted:true,reduceMotion:true}
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const state=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').textContent,
    paused:document.querySelector('#top [data-act=pause]').classList.contains('active'),
    focus:document.activeElement.dataset.act||document.activeElement.id,
    exterior:document.querySelector('#game').classList.contains('exterior'),
    crew:document.querySelector('#crewCall').innerText
  }))
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    const watch=p.locator('#top [data-act=watchHistory]')
    for(const view of views){
      if(view==='sea'){
        await p.keyboard.press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      await watch.focus()
      const row={width,height,options,fixture,save:hash(raw),view,before:await state()}
      report.runs.push(row)
      if(reid)return await reviewHunt(p,state,row,paused,review)
      assert.ok(row.before.paused)
      await watch.press('Enter')
      await p.waitForSelector('#panel[open] #watchHistory')
      assert.equal((await state()).focus,'logClock')
      const open=row.open=await p.evaluate(measure)
      console.log(width,fixture,view,open.side,open.crew.overlap,open.helm.overlap,open.buttons.map(b=>b.label))
      await p.screenshot({path:OUT+'/'+width+'-'+fixture+'-'+view+'.jpg',quality:90})
      if(!baseline){
        row.hint=await p.evaluate(()=>getComputedStyle(document.querySelector('#crewCall'),'::after').content)
        assert.match(row.hint,/Close Watch to respond while paused/)
        assert.match(await p.getAttribute('#logClock','aria-describedby'),/\bwatchDecision\b/)
        assert.equal(await p.textContent('#watchDecision'),row.before.crew+' Close Watch to respond while paused.')
      }
      const action=hunt?/break off/i:fixture==='close'?/evade/i:/patch/i
      assert.ok(open.buttons.some(b=>action.test(b.label)))
      await p.keyboard.press('ArrowLeft')
      row.review=await p.evaluate(measure)
      assert.equal(row.review.side,open.side)
      for(const layout of [open,row.review]){
        assert.equal(layout.helm.overlap,0)
        for(const area of [layout.crew,...layout.buttons]){
          assert.ok(area.visible)
          if(!baseline)assert.equal(area.overlap,0)
        }
      }
      const opposite=open.side==='right'?'left':'right'
      for(const [step,side] of [['move',opposite],['expand','wide'],['compact',opposite]]){
        await p.locator(step==='move'?'[data-log-edge]':'[data-log-size]').press('Enter')
        row[step]=await p.evaluate(measure)
        assert.equal(row[step].side,side)
        assert.equal(row[step].time,open.time-1)
      }
      if(hunt)await p.screenshot({path:OUT+'/'+width+'-hunt-'+view+'-moved.jpg',quality:90})
      await p.keyboard.press('Escape')
      await p.clock.fastForward(1500)
      row.after=await state()
      assert.deepEqual(row.after,row.before)
      const journal=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
      assert.equal(await journal(),raw)
      if(hunt){
        const button=p.locator('#crewCall [data-act=breakOff]')
        assert.match(row.after.crew,/Hunt continues either way/)
        await button.press('Enter')
        assert.ok(!await button.isVisible())
        row.ordered=await state()
        await p.keyboard.press('Escape')
        await p.locator('[data-act=leaveCareer]:visible').press('Enter')
        await p.locator('[data-act=saveCaptainExit]:visible').press('Enter')
        await p.waitForSelector('#continueCareer:visible')
        const saved=await journal()
        assert.equal(saved,hunt.expected)
        row.saved=hash(saved)
        await p.reload()
        await p.focus('#continueCareer')
        row.title=await p.innerText('#menuHint')
        assert.match(row.title,/Helicopter still hunting/)
        assert.match(row.title,/Hold fire until port/)
        await p.locator('#continueCareer').press('Enter')
        row.restored=await state()
        assert.ok(row.restored.paused)
        assert.equal(row.restored.clock,row.before.clock)
        assert.equal(row.restored.crew,row.ordered.crew)
        assert.ok(!await button.isVisible())
        assert.equal(await journal(),saved)
        await p.screenshot({path:OUT+'/'+width+'-hunt-'+view+'-restored.jpg',quality:90})
      }
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    if(reid){
      for(const view of ['chart','sea'])for(const paused of [true,false])
        for(const review of [false,true])await run(...size,'reid',[view],paused,review)
    }else if(hunt)for(const view of ['chart','sea'])await run(...size,'hunt',[view])
    else for(const fixture of ['close','continue-after'])await run(...size,fixture)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
