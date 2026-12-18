// #60. A flight arrives as the patch ends, with a Sonar report still due.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

// --timeout or --skip moves the hit 20 seconds later. The repair deadline now coincides
// with Fleet's hunt report. --baseline records the old hidden action.
const timeout=process.argv.includes('--timeout')
const inspect=process.argv.includes('--inspect')
if(inspect)assert.ok(timeout,'Use --inspect with --timeout')
const skip=process.argv.includes('--skip')
assert.ok(!(skip&&timeout),'Choose --skip or --timeout')
const decision=timeout||skip
const receipt=skip?'Drive patch skipped · Kit kept':'Drive patch timed out · Kit kept'
function checkReceipt(text){
  assert.equal(text.split(receipt).length,2,receipt)
  assert.doesNotMatch(text,/Drive patch window closed/)
  assert.doesNotMatch(text,skip?/Drive patch timed out/:/Drive patch skipped/)
}
const large=process.argv.includes('--large')
const wait=decision&&process.argv.includes('--wait')
const baseline=timeout&&process.argv.includes('--baseline')
const out=process.env.OUT||'results/flight-watch',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const report={timeout,skip,wait,baseline,inspect,sha256:hash(body),runs:[],errors:[],passed:false}
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]

function fixture(){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  function save(){
    assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,storage.raw,storage).ok)
    return storage.raw
  }
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  const delay=decision?20:0
  until(16+delay)
  issue('fire')
  until(52+delay)
  assert.equal(s.battle.response.due,106+delay)
  assert.ok(s.logTimes.includes(52+delay))
  until(106+delay)
  assert.equal(s.battle.response.outcome,'hit')
  if(!decision){
    issue('patch')
    respond(s)
  }
  until(decision?133:130)
  issue('survey','Sonar')
  until(decision?143:135)
  const before=save(),orders=helm(s),kits=s.repairs
  if(skip)issue('declinePatch')
  if(!decision){
    until(136)
    assert.equal(s.battle.patch.finished,136)
  }
  const due=decision?145:142
  assert.deepEqual(s.battle.observation,{station:'Sonar',until:due})
  until(144)
  if(decision){
    assert.ok(kits>0)
    assert.equal(s.repairs,kits)
  }
  if(wait)until(150)
  issue('breakOff')
  if(decision&&!wait)until(145)
  const card=s.battle.reports166[0]
  assert.equal(card.station,'Sonar')
  assert.equal(card.time,due)
  assert.deepEqual(helm(s),orders)
  assert.ok(!order(s,'prepare','single'))
  return {before,orders,kits,expected:save(),state:s,card}
}

async function play(browser,chart,running,camera){
  const {before,orders,kits,expected,state,card}=fixture()
  const viewport=(chart||inspect)&&!large?{width:1440,height:900}:{width:1920,height:1080}
  const scale=large?150:(chart||inspect)?120:100
  const name=chart?'chart-pointer':'exterior-keys'
  if(chart&&!inspect){
    await writeFile(out+'/before.json',before+'\n')
    if(!baseline)await writeFile(out+'/after.json',expected+'\n')
  }
  const run={name,viewport,scale,orders,before:hash(before)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})},{name:captainKey,value:before}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=phase=>p.screenshot({path:out+'/'+name+'-'+phase+'.jpg',quality:89})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const pause='[data-act=pause]',button='#crewCall [data-act=breakOff]'
  async function use(selector){
    const control=p.locator(selector+':visible')
    if(!chart)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  let time=decision?143:135
  async function advance(end){
    while(time<end){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      time++
      if(timeout&&time===144){
        run.expiryFocus=await p.evaluate(()=>document.activeElement.id)
        assert.equal(run.expiryFocus,'ownSystems')
      }
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function sample(phase){
    await p.clock.fastForward(100)
    const crew=await p.innerText('#crewCall')
    const owner=await p.innerText('#helm .helmIdentity')
    const mode=await p.locator('#helm .helmIdentity span').evaluate(el=>{
      const {left,top,right,bottom}=el.getBoundingClientRect()
      const clear=[left+1,(left+right)/2,right-1].every(x=>el.contains(document.elementFromPoint(x,(top+bottom)/2)))
      return {left,top,right,bottom,clear}
    })
    const center=await p.locator('#centerSable').boundingBox()
    const box=await p.locator('#helm').boundingBox()
    const panel=await p.locator('#crewCall').boundingBox()
    const timer=await p.locator('#top .timer').boundingBox()
    const gap=panel.y-timer.y-timer.height
    run[phase]={time,crew,owner,box,gap,mode,center}
    if(!baseline)assert.ok(gap>=4,'Crew call overlaps timer, gap '+gap)
    console.log(name,phase,time,crew)
    await shot(phase)
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.match(owner,/^Sable · Manual$/i)
    if(!baseline){
      assert.ok(mode.clear&&mode.bottom<=box.y,'Sable mode must be visible above the gauges')
      if(center)assert.ok(mode.right<center.x,'Mode overlaps Center')
      // Reload always returns to the chart, including after exterior play.
      assert.equal(!!center,chart||phase==='reload')
      if(!!center===chart)assert.deepEqual(mode,run.arrival.mode)
    }
    assert.deepEqual(box,run.arrival.box)
    return crew
  }
  try{
    const startDate=new Date('2026-01-01')
    await p.clock.install({time:startDate})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+startDate+60000))
    if(!baseline&&!inspect){
      await p.focus('#continueCareer')
      run.title=await p.innerText('#menuHint')
      if(decision)assert.match(run.title,/Helicopter overhead · Intent unknown/)
      else assert.doesNotMatch(run.title,/Helicopter/)
      assert.doesNotMatch(run.title,/hunting|Break off/)
      await shot('title')
    }
    await use('#continueCareer')
    if(!chart)await p.keyboard.press('v')
    await p.waitForSelector(chart?'#map:visible':'#game.exterior #sea:visible')
    if(inspect){
      Object.assign(run,{running,camera,clocks:[]})
      const view='#crewCall [data-act=viewFlight]'
      const focus=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id)
      const buttons=()=>p.locator('#crewCall button:visible').evaluateAll(nodes=>nodes.map(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        const clear=el.contains(document.elementFromPoint(x+width/2,y+height/2))
        return {action:el.dataset.act,x,y,width,height,clear,disabled:el.disabled}
      }))
      await p.clock.fastForward(100)
      assert.ok(await p.isVisible(pause+'.active'))
      assert.equal(await p.innerText('#clock'),clock(143))
      run.arrival=await p.innerText('#crewCall')
      assert.match(run.arrival,/Decide in 1s · Timer paused/)
      assert.match(run.arrival,/Helicopter overhead · Intent unknown/)
      if(!baseline)assert.match(run.arrival,/View stays paused/)
      run.buttons=await buttons()
      for(const key of ['patch','declinePatch','viewFlight'])
        assert.ok(run.buttons.some(b=>b.action===key&&b.clear&&!b.disabled),key)
      if(camera&&!running)await shot('arrival')
      if(running)await use(pause)
      await p.clock.fastForward(700)
      assert.equal(await p.innerText('#clock'),clock(143))
      if(running)assert.doesNotMatch(await p.innerText('#crewTask'),/Timer paused/)
      run.beforeView=await p.innerText('#crewCall')
      if(!baseline&&running){
        assert.match(run.beforeView,/Pause first to inspect/)
        assert.doesNotMatch(run.beforeView,/View stays paused/)
      }
      assert.deepEqual(await buttons(),run.buttons)
      if(camera){
        if(running)await shot('running')
        await use(view)
        await p.waitForSelector('#watch[data-mode=observer]')
        run.viewFocus=await focus()
        assert.equal(run.viewFocus,'returnSable')
        run.viewButtons=await buttons()
        assert.ok(run.viewButtons.every(b=>b.clear&&!b.disabled))
        if(!baseline||!chart)assert.deepEqual(run.viewButtons,run.buttons.filter(b=>b.action!=='viewFlight'))
      }
      for(const ms of [300,1000,1000,700]){
        await p.clock.fastForward(ms)
        run.clocks.push(await p.innerText('#clock'))
        if(ms===300&&running){
          run.expiry=await p.innerText('#crewCall')
          checkReceipt(run.expiry)
          assert.doesNotMatch(run.expiry,/Pause first to inspect|View stays paused/)
          if(camera)assert.ok(!await p.isVisible(view))
        }
      }
      if(camera){
        await p.keyboard.press('Home')
        run.homeFocus=await focus()
        assert.equal(run.homeFocus,'cameraToggle')
        assert.equal(await p.getAttribute('#watch','data-mode'),'own')
      }
      assert.deepEqual(run.clocks,[144,145,146,146].map(t=>clock(running?t:143)))
      run.end=await p.innerText('#crewCall')
      if(running)checkReceipt(run.end)
      else{
        assert.equal(run.end,run.arrival)
        run.homeButtons=await buttons()
        assert.ok(run.homeButtons.every(b=>b.clear&&!b.disabled))
        if(!baseline||!chart)assert.deepEqual(run.homeButtons,run.buttons)
        assert.equal(await journal(),before)
      }
      await p.keyboard.press('k')
      run.watch=await p.innerText('#allLog')
      if(running)checkReceipt(run.watch)
      else assert.doesNotMatch(run.watch,/Drive patch timed out/)
      await p.keyboard.press('Escape')
      if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
      await use('[data-act=leaveCareer]')
      await use('[data-act=saveCaptainExit]')
      await p.waitForSelector('#continueCareer:visible')
      const saved=await journal()
      run.saved=hash(saved)
      const {state:restored,inputs}=loadCaptain({getItem:()=>saved}).replay
      run.kits=restored.repairs
      assert.equal(run.kits,kits)
      assert.equal(restored.time,running?146:143)
      assert.deepEqual(helm(restored),orders)
      assert.deepEqual(inputs,loadCaptain({getItem:()=>before}).replay.inputs)
      return run
    }
    if(decision){
      assert.match(await sample('arrival'),/Drive · Decide in 1s/)
      if(!baseline){
        const view='#crewCall [data-act=viewFlight]'
        const controls=()=>Promise.all(['patch','declinePatch'].map(key=>p.locator('#crewCall [data-act='+key+']').boundingBox()))
        assert.match(run.arrival.crew,/Helicopter overhead · Intent unknown/)
        assert.doesNotMatch(run.arrival.crew,/hunting|routine|recall|Break off|Compare exits/i)
        assert.ok(await p.isVisible(view))
        const prior=await journal()
        run.patchButtons=await controls()
        assert.equal(await p.innerText('#patchSpeedGoal'),'Speed goal · Patch 9 kn / Skip 5 kn')
        assert.equal(await p.innerText('#waterPatch'),'Patch · 7% water · leaks sealed')
        assert.equal(await p.innerText('#waterSkip'),'Skip · 7% water · rising')
        assert.ok(await p.locator('#crewWater').evaluate(el=>[...el.children].every(n=>{
          const r=n.getBoundingClientRect()
          return n.scrollWidth<=n.clientWidth+1&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })))
        assert.ok(await p.locator(view).evaluate(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }))
        if(!chart){
          await use(view)
          await p.clock.fastForward(100)
          assert.equal(await p.getAttribute('#watch','data-mode'),'observer')
          assert.equal(await p.isVisible(view),false)
          assert.match(await p.innerText('#crewCall'),/Intent unknown/)
          assert.deepEqual(await controls(),run.patchButtons)
          await shot('overhead')
          await p.keyboard.press('Home')
          await p.clock.fastForward(100)
          assert.equal(await p.getAttribute('#watch','data-mode'),'own')
          assert.deepEqual(await controls(),run.patchButtons)
          assert.equal(await p.innerText('#crewCall'),run.arrival.crew)
        }
        assert.equal(await p.innerText('#clock'),clock(time))
        assert.equal(await journal(),prior)
        // More than a second of wall time must leave the last game second intact.
        assert.ok(await p.isVisible(pause+'.active'))
        const task=()=>p.innerText('#crewTask')
        run.heldTask=await task()
        assert.match(run.heldTask,/Decide in 1s · Timer paused$/)
        await p.clock.fastForward(2000)
        assert.equal(await task(),run.heldTask)
        assert.equal(await p.innerText('#clock'),clock(143))
        await use(pause)
        run.liveTask=await task()
        assert.equal(run.liveTask,run.heldTask.replace(' · Timer paused',''))
        assert.deepEqual(await controls(),run.patchButtons)
        assert.equal(await p.innerText('#clock'),clock(143))
        await shot('running')
        await use(pause)
        assert.equal(await task(),run.heldTask)
        assert.deepEqual(await controls(),run.patchButtons)
        assert.equal(await journal(),prior)
      }
      if(skip){
        if(!await p.isVisible(pause+'.active'))await use(pause)
        await use('#crewCall [data-act=declinePatch]')
        run.skipFocus=await p.evaluate(()=>document.activeElement.id)
        assert.equal(run.skipFocus,'ownSystems')
        assert.ok(await p.isVisible(pause+'.active'))
        checkReceipt(await sample('skipped'))
      }else{
        if(await p.isVisible(pause+'.active'))await use(pause)
        await p.locator('#crewCall [data-act=patch]').focus()
      }
    }else{
      await advance(136)
      const arrival=await sample('arrival')
      assert.match(arrival,/aircraft|helicopter|flight|air patrol/i)
      assert.match(arrival,/Intent unknown/)
      assert.match(arrival,/Breach sealed in Drive/)
    }
    await advance(144)
    const hunt=await sample('hunt')
    if(decision){
      if(baseline)assert.match(hunt,/Drive patch window closed/)
      else checkReceipt(hunt)
      assert.ok(!await p.isVisible('#crewWater'))
      assert.ok(!await p.isVisible('#crewCall [data-act=patch]'))
      assert.ok(!await p.isVisible('#crewCall [data-act=declinePatch]'))
      run.hunt.actionable=await p.isVisible(button)
      if(baseline){
        assert.ok(!run.hunt.actionable)
        await advance(149)
        assert.ok(!await p.isVisible(button))
        await advance(150)
        assert.ok(await p.isVisible(button))
        run.firstVisible=time
        return
      }
    }
    const compare='#crewCall [data-act=huntExits]'
    assert.ok(await p.isVisible(compare))
    const original=await journal()
    if(chart)await use(compare)
    else await p.locator(compare).press('Space')
    const panel=p.locator('#panel[open] #passageReview')
    await panel.waitFor({state:'visible',timeout:5000})
    run.exits=await panel.innerText()
    assert.match(run.exits,/Helicopter hunt/)
    assert.match(run.exits,/assignment incomplete/)
    assert.match(run.exits,/East exit/i)
    assert.match(run.exits,/West exit/i)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
    if(decision){
      assert.match(run.exits,/loss at [0-9:]+ elapsed/)
      run.crewColors=await panel.evaluate(el=>['#crewOutlook','#crewOutlook thead','[data-act=reviewCrew]'].map(selector=>getComputedStyle(el.querySelector(selector)).color))
      for(const color of run.crewColors)assert.ok(Math.min(...color.match(/\d+/g).map(Number))>=150,color)
    }
    await shot('exits')
    await p.clock.fastForward(2000)
    if(chart)await use('#passageReview [data-act=close]')
    else await p.keyboard.press('Escape')
    await panel.waitFor({state:'hidden'})
    assert.equal(await journal(),original)
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.ok(await p.isVisible(pause+'.active'))
    assert.equal(await p.innerText('#crewCall'),hunt)
    assert.match(hunt,/Hunt continues either way/)
    assert.doesNotMatch(hunt,/37s/) // Private departure time is unknown to the crew.
    assert.ok(await p.isVisible(button))
    assert.match(await p.innerText(button),/Break off.*(patrol|port)/i)
    assert.ok(await p.locator(button).evaluate(node=>{
      const {left,top,right,bottom}=node.getBoundingClientRect()
      return left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&
        node.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
    }))
    if(!decision){
      await use(pause)
      await p.keyboard.press('q')
      await panel.waitFor({state:'visible',timeout:5000})
      assert.match(await panel.innerText(),/resume 1×/)
      await p.clock.fastForward(2000)
      await p.keyboard.press('Escape')
      assert.equal(await p.innerText('#clock'),clock(time))
      await panel.waitFor({state:"hidden"})
      // Native dialog close refreshes the pause icon on the next frame.
      await p.clock.fastForward(50)
      assert.ok(!await p.isVisible(pause+'.active'))
      await use(pause)
      assert.equal(await journal(),original)
      run.runningReview=true
    }
    if(wait){
      const positions=()=>Promise.all([button,compare,'#crewCall [data-act=viewFlight]'].map(q=>p.locator(q).boundingBox()))
      run.buttons=await positions()
      await advance(150)
      assert.doesNotMatch(await sample('cleared'),/Drive patch/)
      assert.deepEqual(await positions(),run.buttons)
    }
    await use(button)
    assert.ok(!await p.isVisible(button))
    assert.ok(!await p.isVisible(compare))
    assert.match(await sample('ordered'),/port/i)
    if(decision&&!wait)await advance(145)
    if(!await p.isVisible('#openReports'))await use('#contactToggle')
    await use('#openReports')
    const row=p.locator('#reportRows button').first()
    run.delivery=await row.innerText()
    assert.equal(await row.locator('time').innerText(),clock(card.time))
    assert.equal(await row.locator('strong').innerText(),card.name)
    assert.match(run.delivery,/Sonar/i)
    await shot('delivery')
    await use('#closeReports')
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,expected)
    run.saved=hash(saved)
    const replay=loadCaptain({getItem:()=>saved}).replay.state
    assert.deepEqual(helm(replay),orders)
    assert.deepEqual(replay,state)
    await p.reload()
    await p.focus('#continueCareer')
    run.returnTitle=await p.innerText('#menuHint')
    assert.match(run.returnTitle,/Helicopter still hunting/)
    assert.equal(run.returnTitle.split('Hold fire until port').length,2)
    assert.doesNotMatch(run.returnTitle,/Break off ends|departed/)
    await shot('return-title')
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.equal(await journal(),saved)
    if(decision){
      run.kits={before:kits,restored:replay.repairs}
      assert.equal(replay.repairs,kits)
      const crew=await sample('reload')
      if(wait)assert.doesNotMatch(crew,/Drive patch/)
      else checkReceipt(crew)
    }
    run.restored=true
    await advance(181)
    run.departure=await p.innerText('#crewCall')
    assert.match(run.departure,/Helicopter departed/)
    await p.keyboard.press('k')
    const history=await p.innerText('#allLog')
    run.watch=history
    if(decision)checkReceipt(history)
    else assert.equal(history.split('Emergency crew clear').length,2)
    for(const line of ['Helicopter overhead','Helicopter hunting','Helicopter departed','Sonar · '+card.name+' reported'])
      assert.equal(history.split(line).length,2,line)
    await shot('watch')
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  report.browser=browser.version()
  for(const chart of [true,false]){
    if(!inspect)await play(browser,chart)
    else for(const running of [false,true]){
      const control=await play(browser,chart,running,false)
      const viewed=await play(browser,chart,running,true)
      for(const key of ['clocks','watch','saved','end'])assert.deepEqual(viewed[key],control[key],key)
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
