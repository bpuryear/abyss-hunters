// OUT=/tmp/trace-overlap node tools/incoming-overlap.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const {BUILD='dist/Abyss.html',OUT='results/incoming-overlap'}=process.env
const body=await readFile(BUILD)
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const replay=value=>loadCaptain({getItem:()=>value}).replay.state
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]
const hash=value=>createHash('sha256').update(value).digest('hex')
const origin='http://localhost',url=origin+'/play'
const warning=process.argv.includes('--warning')
const baseline=process.argv.includes('--baseline')
const flightControl=process.argv.includes('--flight-control')
const captions=process.argv.includes('--captions'),control=process.argv.includes('--control')
const desktop=process.argv.includes('--desktop'),switches=process.argv.includes('--switches')
const pointer=process.argv.includes('--pointer')
const passControl=process.argv.includes('--pass-control')
const viewport=desktop?{width:1920,height:1080}:{width:1440,height:900}
const options={scale:desktop?(switches?150:100):120,muted:true,reduceMotion:true,quality:'high'}
if(captions)options.captions=true
const report={warning,pointer,captions,control,flightControl,passControl,switches,sha256:hash(body),fixture:hash(raw),viewport,options,runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
async function play(browser,choice){
  const run={choice,views:[]}
  report.runs.push(run)
  const s=replay(raw),orders=helm(s),evade=choice==='evade'
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:'options',value:JSON.stringify(options)},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>pointer?p.locator(selector+':visible').click():p.locator(selector+':visible').press('Enter')
  const shot=name=>p.screenshot({path:OUT+'/'+choice+'-'+name+'.jpg',quality:90})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const pause='[data-act=pause]',escape='#crewCall [data-act=evade]'
  const missLabel=evade&&!passControl?'Missed Sable':''
  async function checkLabel(selector,expected){
    const label=await p.locator(selector).evaluate(el=>{
      const {x,y,width,height}=el.getBoundingClientRect()
      const overlaps=[...document.querySelectorAll('#helm,#crewCall,#watch,#weaponDuty,button')].filter(node=>{
        const r=node.getBoundingClientRect()
        return r.width&&r.height&&r.left<x+width&&r.right>x&&r.top<y+height&&r.bottom>y
      }).map(node=>node.id||node.dataset.act||node.innerText)
      return {text:el.textContent,x,y,width,height,overlaps}
    })
    assert.equal(label.text,expected)
    if(expected){
      const {x,y,width,height,overlaps}=label
      assert.ok(width&&height&&x>=0&&y>=0&&x+width<=viewport.width&&y+height<=viewport.height)
      assert.deepEqual(overlaps,[])
    }
    return label
  }
  async function checkCaption(name,expected=''){
    run.captions??={}
    await shot(name)
    run.captions[name]=await checkLabel('#crewCaption',expected)
  }
  async function checkMarker(expected){
    await p.waitForSelector('#incomingMark',{state:expected?'visible':'hidden',timeout:5000})
    if(expected)return checkLabel('#incomingMark b',expected)
  }
  async function switchViews(expected){
    run.switches??=[]
    const before=await journal()
    for(const key of ['w','Home','p','Escape']){
      await p.keyboard.press(key)
      await p.clock.fastForward(100)
      const label=await checkMarker(key==='w'||key==='p'?'':expected)
      assert.equal(await p.innerText('#clock'),clock(s.time))
      assert.equal(await p.isVisible('#game.photo'),key==='p')
      assert.equal(await p.getAttribute('#watch','data-mode'),key==='w'?'event':'own')
      run.switches.push({time:s.time,key,marker:!!label,label})
    }
    assert.equal(await journal(),before)
  }
  async function advance(end){
    while(s.time<end){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      step(s)
      respond(s)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function sample(name,mode){
    await p.clock.fastForward(100)
    const view=await p.evaluate(()=>{
      const q=x=>document.querySelector(x)
      const controls={}
      for(const selector of ['#helm','#ownWeapons','#contactToggle','#ownSystems','[data-act=pause]']){
        const el=q(selector),{x,y,width,height}=el.getBoundingClientRect()
        controls[selector]={x,y,width,height,hit:el.contains(document.elementFromPoint(x+width/2,y+height/2))}
      }
      return {time:q('#clock').innerText,owner:q('#helm .helmIdentity').innerText,
        weapon:q('#wakeTitle').textContent,plan:q('#wakePlan').textContent,
        mode:q('#watch').dataset.mode,watch:q('#watch').innerText,crew:q('#crewCall').innerText,controls}
    })
    view.viewIncoming=await p.isVisible('[data-act=viewIncoming]')
    view.marker=await p.isVisible('#incomingMark')
    run.views.push({name,...view})
    console.log(choice,name,view.time,view.mode,view.watch,view.crew)
    await shot(name)
    assert.equal(view.time,clock(s.time))
    assert.match(view.owner,/^Sable · Manual$/i)
    assert.equal(view.mode,mode)
    if(mode==='own')assert.match(view.watch,/Your boat · Sable/i)
    assert.doesNotMatch(view.crew,/Sable · Sable/i)
    assert.equal(view.weapon,'Your torpedo · Petrel')
    const expected=mode!=='own'?'':s.time===152?'Incoming':s.time===154?missLabel:''
    assert.equal(view.marker,!!expected)
    if(expected)run.views.at(-1).label=await checkMarker(expected)
    if(mode==='event')assert.match(view.watch,/Target · Petrel/i)
    if(name==='impact'){
      if(evade)assert.match(view.crew,/Torpedo missed Sable/)
      assert.match(view.watch,/Impact camera/i)
      assert.match(view.plan,/Confirmed sunk · 03:03/)
    }else{
      assert.equal(view.plan,clock(183-s.time)+' to report')
      if(mode==='event')assert.match(view.watch,/Your torpedo/i)
    }
    assert.equal(view.viewIncoming,false)
    assert.deepEqual(view.controls,run.views[0].controls)
    for(const [selector,c] of Object.entries(view.controls))if(selector!=='#helm')assert.ok(c.hit,selector)
    return view
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(warning){
      await p.focus('#continueCareer')
      run.preview=await p.innerText('#menuHint')
      assert.match(run.preview,/Routine helicopter passage/)
    }
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),'02:27')
    if(warning){
      run.chart=await p.innerText('#crewCall')
      assert.equal(run.chart.includes('Launch stays manual.'),!control)
      await shot('warning')
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      run.brief=await p.innerText('#panel')
      await shot('brief')
      await p.keyboard.press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      for(const line of [run.chart,run.brief]){
        assert.match(line,/Evade within 7s/)
        assert.equal(line.includes('Routine helicopter passage'),!control)
      }
      assert.ok(await p.locator(escape).evaluate(el=>{
        const r=el.getBoundingClientRect()
        return [r.left+3,r.right-3].every(x=>el.contains(document.elementFromPoint(x,r.top+r.height/2)))
      }))
      await use('#deskClose')
      await use('#top [data-act=watchHistory]')
      run.watch=await p.innerText('#allLog')
      assert.equal(run.watch.split('Routine helicopter passage').length,2)
      await p.keyboard.press('Escape')
      assert.equal(await journal(),raw)
    }
    if(captions)await checkCaption('continued-warning')
    assert.equal(await p.innerText('#ownWeapons small'),baseline?'Ready · Petrel':'Ready')
    if(!baseline)assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Petrel')
    await use('#ownWeapons')
    await use('#weaponDrawer [data-act=fire]')
    assert.ok(order(s,'fire'))
    if(await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await advance(149)
    const outward=await sample('outward','event')
    assert.match(outward.crew,/Incoming torpedo · Sable/i)
    if(!baseline)assert.match(outward.crew,/Launched weapon continues/)
    assert.ok(await p.isVisible(escape))
    const flightButton='#crewCall [data-act=viewFlight]'
    assert.ok(!await p.isVisible(flightButton))
    await p.keyboard.press('Home')
    if(evade){
      await use(escape)
      assert.ok(order(s,'evade'))
    }
    await advance(152)
    const home=await sample('home','own')
    assert.match(home.crew,evade?/Sable evading/:/Incoming torpedo · Sable/)
    if(warning){
      for(const view of [outward,home]){
        assert.equal(view.crew.includes('Routine helicopter passage'),!control)
        assert.doesNotMatch(view.crew,/Launch stays manual|missed Sable|hit Sable|Helicopter departed/i)
      }
      assert.equal(await p.isVisible(flightButton),false)
    }else if(switches)await switchViews('Incoming')
    await advance(154)
    const outcome=await sample('outcome','own')
    assert.match(outcome.crew,evade?/Torpedo missed Sable/:/Torpedo hit Sable/)
    if(captions)await checkCaption('incoming',control?'':evade?'Crew · Torpedo passed Sable':'Crew · Torpedo hit Sable')
    assert.equal(await p.isVisible('#crewCall [data-act=patch]'),!evade)
    run.canObserve=await p.isVisible(flightButton)
    if(!baseline){
      // A public flight remains observable during a repair decision too.
      assert.equal(run.canObserve,!flightControl)
      if(run.canObserve){
        assert.match(outcome.crew,/Routine helicopter passage/)
        assert.match(outcome.crew,evade?/40s left/:/Drive · Decide in 18s · Timer paused/)
      }
    }
    if(switches&&evade)await switchViews(missLabel)
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal(),restored=replay(saved)
    run.saved=hash(saved)
    assert.deepEqual(restored,s)
    assert.deepEqual(helm(restored),orders)
    const {incoming,weapon}=restored.battle
    run.incoming=incoming
    run.weapon=weapon
    assert.equal(incoming.phase,evade?'miss':'hit')
    assert.equal(incoming.id,'incoming-88')
    assert.equal(weapon.id,'order-147')
    assert.equal(weapon.targetName,'Petrel')
    assert.equal(weapon.end,183)
    await p.reload()
    await p.focus('#continueCareer')
    run.hint=await p.innerText('#menuHint')
    console.log(choice,run.hint)
    await shot('title')
    await use('#continueCareer')
    assert.equal(await journal(),saved)
    assert.equal(await p.innerText('#crewCall'),outcome.crew)
    if(warning)return
    if(captions){
      await p.clock.fastForward(100)
      await checkCaption('continued-outcome')
    }
    await use('#patrolTaskNow')
    run.orders=await p.innerText('#orderDetails')
    await shot('orders')
    run.clearance=await p.evaluate(()=>{
      const rect=id=>document.getElementById(id).getBoundingClientRect()
      const tools=rect('chartTools'),crew=rect('crewCall'),helm=rect('helm')
      const buttons=[document.getElementById('chartTools'),...document.querySelectorAll('#crewCall button')]
      return {above:crew.top-tools.bottom,below:helm.top-crew.bottom,hit:buttons.filter(b=>b.offsetWidth).map(b=>{
        const r=b.getBoundingClientRect()
        return [b.innerText,b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
      })}
    })
    if(!baseline){
      assert.ok(run.clearance.above>0&&run.clearance.below>0,JSON.stringify(run.clearance))
      assert.ok(run.clearance.hit.every(([,hit])=>hit),JSON.stringify(run.clearance))
    }
    await use('#deskClose')
    assert.equal(await journal(),saved)
    for(const text of [run.hint,run.orders]){
      assert.match(text,baseline?/Impact in 29 s/:/Your torpedo · Petrel · Report in 29 s/)
      if(!baseline){
        assert.doesNotMatch(text,/Impact in|Confirmed sunk/)
        assert.match(text,/Return deadline · 23 h 57 min 26 s remaining/)
      }
    }
    if(!baseline){
      assert.match(run.hint,/Chart and timers paused · .* exit selected/)
      assert.match(run.hint,/1 VLS round aboard/)
      assert.match(run.hint,evade?/Torpedo missed Sable/:/Torpedo hit Sable/)
      if(evade)assert.match(run.hint,/Evade blocks Sable’s launches · 40s left/)
    }
    if(run.canObserve){
      run.panels=[]
      for(const [button,close] of [['#ownWeapons','#ownWeapons'],['#contactToggle','#deskClose']]){
        await use(button)
        const reachable=await p.locator(flightButton).evaluate(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })
        await shot(button.slice(1))
        assert.ok(reachable,button)
        run.panels.push(button)
        await use(close)
      }
    }
    if(run.canObserve&&switches){
      await use(flightButton)
      await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(100)
      await checkMarker('')
      run.flight=await p.innerText('#watch')
      assert.match(run.flight,/Observing · Helicopter/i)
      assert.match(await p.innerText('#helm .helmIdentity'),/Sable · Manual/i)
      assert.equal(await p.innerText('#clock'),'02:34')
      assert.equal(await p.innerText('#wakeTitle'),'Your torpedo · Petrel')
      await shot('flight')
      await p.keyboard.press('Home')
      assert.match(await p.innerText('#watch'),/Your boat · Sable/i)
      await sample('restored','own')
      assert.equal(await journal(),saved)
      await advance(160)
      await sample('passed','own')
      await p.keyboard.press('v')
      await p.waitForSelector('#map:visible')
      assert.deepEqual(helm(s),orders)
    }
    // Run the long interval on chart, then rejoin the same round just before impact.
    if(run.canObserve){
      await advance(179)
      assert.ok(await p.isVisible(flightButton))
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.locator(flightButton).focus()
      await p.clock.fastForward(1000)
      step(s)
      respond(s)
      assert.equal(await p.innerText('#clock'),'03:00')
      run.beforeDeparture=await p.evaluate(()=>document.activeElement.dataset.act)
      assert.equal(run.beforeDeparture,'viewFlight')
      await p.clock.fastForward(1000)
      step(s)
      respond(s)
      run.afterDeparture=await p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName)
      assert.equal(run.afterDeparture,'ownSystems')
    }
    await advance(182)
    assert.ok(!await p.isVisible(flightButton))
    if(run.canObserve){
      run.departure=await p.innerText('#crewCall')
      assert.match(run.departure,/Helicopter departed/)
      if(evade)assert.match(run.departure,/12s left/)
      else assert.doesNotMatch(run.departure,/Evade blocks|Decide in/)
    }
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await sample('resumed','event')
    await advance(183)
    await sample('impact','event')
    assert.deepEqual(helm(s),orders)
  }catch(error){
    run.error=error.message
    await shot('failure')
    throw error
  }finally{await p.close()}
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  report.browser=browser.version()
  for(const choice of ['evade','continue'])await play(browser,choice)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
