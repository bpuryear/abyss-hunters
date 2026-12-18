// #6 #397. Compare the title against the actual paused chart using saved inputs.
import {fixture} from './prepared-order.mjs'
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {respond} from '../combat-watch.js'
import {saveWar,loadCaptain,captainKey} from '../captain-save.js'
import {clock} from '../operations.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/war-preview',url='http://localhost/play'
const crossing=process.argv.includes('--crossing')
const trafficControl=process.argv.includes('--traffic-control')
const compare=process.argv.includes('--compare')
const held=process.argv.includes('--held')
const late=process.argv.includes('--late-stop')
const brake=late||process.argv.includes('--brake')
const brakeTime=late?1040:1030
const brakeHold=brakeTime-943
const leaving=brake||process.argv.includes('--leave-circle')
const returning=leaving||held||compare||process.argv.includes('--return')
const baseline=process.argv.includes('--baseline')
const holdCue=baseline||process.argv.includes('--prior-hold')?'Stay in circle':'Leaving circle resets hold'
const genericReport=baseline||trafficControl||process.argv.includes('--station-control')
const observation=seconds=>(genericReport?'Report':'Sonar report')+' in '+seconds+' s'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
function journal(west,pending,booked){
  const state=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    assert.equal(order(state,key,value),true)
    record(inputs,state,key,value)
  }
  if(booked)issue('bookExit')
  if(west)issue('selectExit')
  if(returning||crossing){
    order(state,'guide')
    record(inputs,state,'guide')
    assert.ok(state.battle.guided)
    if(leaving){
      while(state.time<1000&&!state.result){step(state);respond(state)}
      for(const [key,value] of [['heading',90],['speed',28]]){
        record(inputs,state,key,value)
        order(state,key,value)
      }
    }
    while(state.time<1500&&!state.result&&(leaving?state.time<(brake?brakeTime:1050):crossing?state.time<(booked?900:943):state.battle.plan.seconds!==state.goal.hold-1)){
      step(state)
      respond(state)
    }
    assert.equal(state.battle.plan.seconds,leaving?(brake?brakeHold:107):crossing?0:state.goal.hold-1)
    if(compare){
      state.battle.selected='P8'
      record(inputs,state,'select','P8')
    }
  }
  if(pending)issue('survey','Sonar')
  const store={raw:null,getItem(){return this.raw},setItem(_,raw){this.raw=raw}}
  assert.ok(saveWar({name:'Reid',seed:7,version:2},[],state,inputs,null,store).ok)
  return store.raw
}
const breach=(await readFile('docs/evidence/crew-handoff/before.json','utf8')).trim()
function assignCrew(){
  const {career,replay:{state,inputs}}=loadCaptain({getItem:()=>breach})
  assert.equal(order(state,'support',0),true)
  record(inputs,state,'support',0)
  order(state,'repair')
  record(inputs,state,'repair')
  respond(state)
  assert.equal(state.repairing,60)
  const store={raw:null,getItem(){return this.raw},setItem(_,raw){this.raw=raw}}
  assert.ok(saveWar(career,[],state,inputs,null,store).ok)
  return store.raw
}
const busy=assignCrew()
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const reacquire=process.argv.includes('--reacquire')
const priorBank=process.argv.includes('--prior-bank')
const shotBank=priorBank||process.argv.includes('--shot-bank')
const priorBrief=process.argv.includes('--prior-brief')
const report={baseline,shotBank,priorBank,priorBrief,reacquire,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
async function run(width,height,scale,west,pending,damage=false,booked=false,flight=null){
  const assigned=damage==='assigned'
  const raw=flight?fixture(flight.kind,flight.age):assigned?busy:damage?breach:journal(west,pending,booked)
  const exit=west?'West exit':'East exit'
  const id=width+'-'+(flight?flight.kind+'-'+flight.age:booked?'diverted':assigned?'assigned':damage?'breach':(west?'west':'east')+(pending?'-pending':'-idle'))
  const row={id,scale,journal:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  try{
    if(crossing||reacquire||shotBank)await p.clock.install({time:new Date('2026-01-01')})
    if(compare)await p.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
      proto.fillText=function(text,...args){
        if(this.canvas.id==='map'&&/ (km|m) wide$/.test(text))window.chartSpan=text
        return draw.call(this,text,...args)
      }
    })
    await p.goto(url)
    if(crossing||reacquire||shotBank)await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const button=p.locator('#continueCareer')
    if(width===1440)await button.hover()
    else await button.focus()
    const hint=p.locator('#menuHint')
    row.hint=await hint.innerText()
    console.log(id,row.hint)
    await shot('title')
    assert.ok(row.hint.includes(exit+' selected'))
    assert.doesNotMatch(row.hint,/Tern/i)
    if(booked&&!baseline)assert.match(row.hint,trafficControl?/West exit selected · East exit booked/:/West exit selected.*\nEast exit booked for Sable/)
    else assert.doesNotMatch(row.hint,/booked/i)
    if(!flight){
      assert.match(row.hint,baseline?/VLS 1 ready/:/1 VLS round aboard/)
      assert.equal(row.hint.includes(observation(damage?2:12)),pending&&(!baseline||returning))
    }
    assert.ok(await hint.evaluate(el=>{
      const range=document.createRange()
      range.selectNodeContents(el)
      return Array.from(range.getClientRects()).every(r=>!r.width||
        r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
        [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,(r.top+r.bottom)/2))))
    }))
    if(width===1440)await button.click()
    else await button.press('Enter')
    await p.waitForSelector('#map:visible')
    row.task=await p.innerText('#patrolTaskNow')
    row.next=await p.innerText('#nextChange')
    row.clock=await p.innerText('#clock')
    if(!flight)assert.ok(row.task.includes(exit))
    if(flight){
      const {kind,age}=flight,vls=kind==='vls'
      const seconds=(vls?24:36)-age
      const report=(vls?'VLS in flight':'Your torpedo')+' · '+(age?'Track expired':'Kelda')+' · Report in '+seconds+' s'
      const sonar=(baseline?'Report':'Sonar report')+' in '+(12-age)+' s'
      assert.equal(row.next,sonar)
      assert.ok(row.hint.includes(vls?(baseline?'VLS spent':'0 VLS rounds aboard'):baseline?'VLS 1 ready':'1 VLS round aboard'))
      row.weaponGap=await p.evaluate(()=>document.querySelector('#wakeRun').getBoundingClientRect().left-
        document.querySelector('#patrolTaskNow').getBoundingClientRect().right)
      if(!baseline)assert.ok(row.weaponGap>0,'Objective overlaps weapon by '+(-row.weaponGap)+' px')
      row.weapon=await p.innerText('#wakeTitle')
      row.timer=await p.innerText('#wakePlan')
      row.follow=await p.isVisible('[data-act=trackWeapon]')
      console.log(row.weapon,row.timer,row.follow)
      assert.equal(row.follow,!age)
      assert.ok(row.weapon.endsWith(age?(baseline?'Report expired':'Track expired'):'Kelda'))
      assert.ok(row.timer.includes('00:'+seconds+' to report'))
      const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
      if(shotBank){
        const pause='[data-act=pause]'
        const round=vls?'VLS':kind==='heavy'?'Heavy torpedo':'Single torpedo'
        async function advance(n){
          for(let i=0;i<n;i++){
            if(await p.isVisible(pause+'.active'))await use(pause)
            await p.clock.fastForward(1000)
          }
          if(!await p.isVisible(pause+'.active'))await use(pause)
        }
        async function sample(stage,time){
          const bank=await p.evaluate(()=>{
            const q=s=>document.querySelector(s),button=q('#ownWeapons'),slot=button.querySelector('small')
            const r=button.getBoundingClientRect()
            return {clock:q('#clock').innerText,title:q('#wakeTitle').innerText,contact:q('#contactToggle').getAttribute('aria-label'),
              label:button.getAttribute('aria-label'),visible:slot.checkVisibility(),text:slot.textContent,
              detail:getComputedStyle(slot,'::before').content,round:getComputedStyle(slot,'::after').content,
              fits:button.scrollHeight<=button.clientHeight+1&&button.scrollWidth<=button.clientWidth+1,
              hit:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
              box:[r.x,r.y,r.width,r.height],helm:['heading','speed','depth'].map(k=>q('#'+k).value)}
          })
          row[stage]=bank
          await shot(stage)
          assert.equal(bank.clock,clock(time))
          assert.ok(bank.hit&&bank.fits)
          assert.deepEqual(bank.box,row.inspect.box)
          assert.deepEqual(bank.helm,row.inspect.helm)
          assert.match(bank.contact,/Royal Viking Star/)
          if(stage==='reported'){
            assert.equal(bank.label,null)
            assert.ok(!bank.visible)
            return
          }
          const expired=stage==='expired'
          assert.equal(bank.title.includes('Track expired'),expired)
          assert.equal(await p.isVisible('[data-act=trackWeapon]'),!expired)
          assert.equal(bank.visible,!priorBank)
          if(priorBank)return
          const state=vls?'In flight':'In water'
          assert.equal(bank.text,state)
          assert.equal(bank.detail,JSON.stringify(expired?'Track expired':'Target · Kelda'))
          assert.equal(bank.round,JSON.stringify(round))
          assert.equal(bank.label,'Weapons · '+round+' · '+state+' · '+(expired?'Track expired':'Target Kelda'))
        }
        await use('#contactToggle')
        await use('[data-unit=P8]')
        await use('#deskClose')
        await sample('inspect',191)
        await advance(1)
        await sample('expired',192)
        await advance(11)
        await sample('renewed',203)
        await p.keyboard.press('w')
        await p.waitForSelector('#game.exterior #sea:visible')
        await p.clock.fastForward(200)
        assert.match(await p.innerText('#watch'),vls?/VLS camera/i:/Torpedo camera/i)
        await sample('camera',203)
        await p.keyboard.press('Home')
        await p.clock.fastForward(100)
        await sample('home',203)
        await advance(seconds-12)
        await sample('reported',191+seconds)
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
        return
      }
      await use('#ownWeapons')
      row.target=await p.innerText('#weaponTarget')
      row.launch=await p.innerText('#weaponDrawer [data-act=fire]')
      await shot('weapons')
      await use('#closeWeapons')
      await use('#patrolTaskNow')
      row.orders=await p.innerText('#orderDetails')
      await shot('orders')
      for(const text of [row.hint,row.orders]){
        assert.ok(text.includes(sonar),text)
        assert.ok(text.includes(baseline?'Impact in '+seconds+' s':report),text)
        if(!baseline&&age)assert.doesNotMatch(text,/(Your torpedo|VLS in flight) · Kelda/)
      }
      await use('#patrolDesk [data-act=brief]')
      row.brief=await p.innerText('#panel')
      row.overflow=await p.locator('.briefBody').evaluate(el=>el.scrollHeight-el.clientHeight)
      await shot('brief')
      await p.keyboard.press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
      await use('#deskClose')
      assert.equal(await p.innerText('#clock'),row.clock)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      if(!baseline&&!priorBrief){
        assert.ok(row.brief.includes(report),row.brief)
        assert.ok(row.brief.includes(sonar))
        assert.doesNotMatch(row.brief,/Prepare a round|Request a report|Ready to launch/)
        assert.equal(row.brief.includes('Track weapon [W]'),row.follow)
        assert.equal(row.brief.includes('Camera unavailable'),!row.follow)
        assert.equal(row.target,age?'Launched · Track expired':'Launched at Kelda')
        assert.equal(row.launch,'Report in 00:'+seconds)
        assert.equal(row.overflow,0)
      }
      if(reacquire){
        const pause='[data-act=pause]'
        for(let i=0;i<11;i++){
          if(await p.isVisible(pause+'.active'))await use(pause)
          await p.clock.fastForward(1000)
        }
        if(!await p.isVisible(pause+'.active'))await use(pause)
        assert.equal(await p.innerText('#clock'),'03:23')
        assert.ok(await p.isVisible('[data-act=trackWeapon]'))
        await use('#patrolTaskNow')
        await use('#patrolDesk [data-act=brief]')
        row.renewed=await p.innerText('#panel')
        assert.ok(row.renewed.includes('Kelda · Report in '+(seconds-11)+' s'))
        assert.match(row.renewed,/Track weapon/)
        assert.doesNotMatch(row.renewed,/Camera unavailable|Sonar report in/)
        await shot('renewed')
        await p.keyboard.press('Escape')
        await use('#deskClose')
        await p.keyboard.press('w')
        await p.waitForSelector('#game.exterior #sea:visible')
        await p.clock.fastForward(200)
        row.camera=await p.innerText('#watch')
        assert.match(row.camera,vls?/VLS camera/i:/Torpedo camera/i)
        await shot('follow')
        await p.keyboard.press('Home')
        await p.clock.fastForward(100)
        assert.ok(await p.isVisible(pause+'.active'))
        assert.equal(await p.innerText('#clock'),'03:23')
        assert.match(await p.innerText('[data-act=trackWeapon]'),/Track weapon/)
      }
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      return
    }
    if(crossing){
      assert.equal(row.clock,booked?'15:00':'15:43')
      assert.match(row.hint,trafficControl?/Chart paused/:/Chart and timers paused/)
      assert.equal(row.hint.includes('West exit selected · Hold blocked · Convoy · Bergen in circle'),!trafficControl)
      assert.equal(row.hint.includes('East exit booked for Sable · Closed · Crossing traffic · 4 s left'),booked&&!trafficControl)
      assert.match(row.task,/West exit · Hold blocked/)
      assert.equal(row.next,observation(12))
      await p.locator('#patrolTaskNow').press('Enter')
      row.orders=await p.innerText('#orderDetails')
      assert.match(row.orders,/Bergen in circle/)
      assert.ok(row.orders.includes(row.next))
      assert.equal(row.orders.includes('Booked for Sable'),booked)
      assert.equal(row.orders.includes('Crossing traffic · 4 s left'),booked)
      assert.ok(row.orders.includes(row.hint.split('\n').find(line=>line.startsWith('Return deadline'))))
      assert.match(row.orders,/You may return with the objective incomplete/)
      // Allow the desk to reserve the measured watch message on the next frame.
      await p.clock.fastForward(100)
      row.gaps=await p.evaluate(()=>{
        const rect=q=>document.querySelector(q).getBoundingClientRect()
        return {hint:rect('#hint').top-rect('#patrolDesk').bottom,
          timer:rect('#patrolDesk').top-rect('#nextChange').bottom,
          tools:rect('#chartTools').top-rect('#patrolTaskNow').bottom}
      })
      row.actions=await p.locator('#deskBody button:visible').evaluateAll(els=>els.map(el=>{
        const r=el.getBoundingClientRect()
        return [el.dataset.act,[r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,y)))]
      }))
      await shot('blocked')
      assert.deepEqual(row.actions,[['changeLane',true],['brief',true]])
      console.log(row.gaps)
      assert.ok(Object.values(row.gaps).every(px=>px>=6))
      await p.locator('#deskClose').press('Enter')
      await p.locator('[data-act=pause]:visible').press('Enter')
      if(booked){
        for(let i=0;i<4;i++)await p.clock.fastForward(1000)
        assert.equal(await p.innerText('#clock'),'15:04')
        assert.equal(await p.innerText('#nextChange'),observation(8))
        await p.locator('#patrolTaskNow').press('Enter')
        row.reopened=await p.innerText('#orderDetails')
        assert.match(row.reopened,/Bergen in circle/)
        assert.match(row.reopened,/Booked for Sable · Hold 90 s\nOpen/)
        return
      }
      await p.clock.fastForward(1000)
      row.credited=await p.innerText('#patrolTaskNow')
      assert.ok(row.credited.includes(holdCue+' · 1 / 210 s'))
      assert.equal(await p.innerText('#nextChange'),observation(11))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      await shot('credited')
      return
    }
    if(!baseline&&!damage&&!returning)assert.ok(row.task.includes('Or return · Hold '))
    if(returning){
      const {state:s}=loadCaptain({getItem:()=>raw}).replay
      assert.equal(row.clock,clock(s.time))
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      const credit=holdCue+' · '+s.battle.plan.seconds+' / '+s.goal.hold+' s'
      console.log(row.task,row.next)
      if(!baseline){
        assert.match(row.hint,/Intercept Kelda incomplete/)
        assert.equal(row.task,'Return with assignment incomplete\n'+exit+' · '+credit)
        assert.ok(row.hint.includes(credit))
        assert.ok(row.task.includes(credit))
      }
      assert.equal(row.next,observation(12))
      await shot('chart')
      if(compare){
        const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
        async function inspection(){
          await p.locator('#contactToggle').press('Enter')
          const selected=await p.getAttribute('#unitList [aria-pressed=true]','data-unit',{timeout:3000})
          await p.locator('#deskClose').press('Enter')
          return {selected,span:await p.evaluate(()=>window.chartSpan)}
        }
        row.inspection=await inspection()
        assert.equal(row.inspection.selected,'P8')
        assert.ok(row.inspection.span)
        row.helm=await helm()
        const review=p.locator('#panel[open] #passageReview')
        for(const action of ['close','confirmPassage']){
          await p.keyboard.press('q')
          await review.waitFor({state:'visible',timeout:5000})
          const warning=await review.locator('.holdCost').innerText()
          assert.ok(warning.includes('Switching resets '+s.battle.plan.seconds+' s held.'))
          row.warning=warning
          if(action==='close')await shot('review')
          const button=review.locator('[data-act='+action+']')
          if(width===1440)await button.click()
          else await button.press('Enter')
          await review.waitFor({state:'hidden'})
          assert.deepEqual(await helm(),row.helm)
          assert.ok(await p.isVisible('[data-act=pause].active'))
          assert.equal(await p.innerText('#clock'),row.clock)
          assert.equal(await p.innerText('#nextChange'),row.next)
          const task=await p.innerText('#patrolTaskNow')
          row[action]=task
          if(action==='close')assert.equal(task,row.task)
          else{
            assert.ok(task.includes(west?'East exit':'West exit'))
            assert.ok(!task.includes(holdCue))
            if(!baseline){
              const reset=west?'East exit circle · 0 / 12 s':'West exit circle · 0 / 210 s'
              assert.ok(task.includes('Or return · Hold '+reset))
            }
          }
          await shot(action)
          assert.deepEqual(await inspection(),row.inspection)
        }
        return
      }
      const pause=p.locator('[data-act=pause]:visible')
      if(width===1440)await pause.click()
      else await pause.press('Enter')
      await p.waitForSelector('#nextWar:visible')
      const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
      row.saved=hash(saved)
      row.panel=await p.innerText('#panel')
      console.log(row.panel.slice(0,240))
      assert.ok(row.panel.includes('Returned via '+exit))
      assert.match(row.panel,/Intercept Kelda incomplete/)
      assert.match(row.panel,/0 t confirmed/)
      assert.equal(JSON.parse(JSON.parse(saved).journal[0].log)[2],s.time+1)
      await shot('port')
      return
    }
    assert.equal(row.clock,damage?'02:23':'00:00')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    await shot('chart')
    if(pending){
      assert.equal(row.next,observation(damage?2:12))
      assert.ok(await p.isVisible('#nextChange'))
      if(!baseline)assert.ok(row.hint.includes(row.next))
    }
    if(booked){
      await p.locator('#patrolTaskNow').press('Enter')
      row.orders=await p.innerText('#orderDetails')
      assert.match(row.orders,/Return via West exit/)
      assert.match(row.orders,/Alternate · East exit · Booked/)
      if(!baseline){
        assert.match(row.orders,/Booked for Sable · Hold 90 s\nTraffic /)
        assert.match(row.orders,/Leaving, switching exits or traffic resets the hold/)
      }
      await shot('orders')
    }else if(assigned){
      await p.locator('#patrolTaskNow').press('Enter')
      row.orders=await p.innerText('#orderDetails')
      assert.match(row.orders,/Stay stopped after repair/)
      assert.match(row.orders,/Workshop in 45 s/)
      const job=genericReport?'Repair 60 s':'Drive repair · 60 s'
      assert.ok(row.orders.includes(job))
      if(!baseline)assert.ok(row.hint.includes(observation(2)+' · Workshop in 45 s · '+job+' · Stay stopped'))
      await shot('orders')
    }else if(damage){
      row.crew=await p.innerText('#crewCall')
      assert.match(row.crew,/Drive · Decide in 1s/)
      if(!baseline){
        assert.match(row.hint,/Depth charges hit Sable · Drive patch · Decide in 1 s/)
        assert.ok(row.hint.indexOf('Drive patch')<row.hint.indexOf(observation(2)))
        assert.ok(row.hint.indexOf('Drive patch')<row.hint.indexOf('Helicopter overhead'))
      }
    }
  }finally{await p.close()}
}
// Book East but nearly complete West. Comparing, saving and resuming must
// preserve the active hold until the player actually selects another exit.
async function heldReturn(width,height,scale,switching){
  const raw=journal(true,true,!leaving)
  const id=width+'-'+(leaving?'leave':switching?'switch':'keep')
  const row={id,scale,original:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const use=async q=>{
    const button=p.locator(q+':visible')
    if(width===1920)return button.press('Enter')
    const {x,y,width:w,height:h}=await button.boundingBox()
    await p.mouse.click(x+w/2,y+h/2)
  }
  const read=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').textContent,
    paused:document.querySelector('#top [data-act=pause]').classList.contains('active'),
    task:document.querySelector('#patrolTaskNow').innerText,
    job:document.querySelector('#nextChange').innerText,
    helm:['heading','speed','depth'].map(k=>document.getElementById(k).value)
  }))
  const stored=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  if(leaving)await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{setTransform,fillText}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.crossing=''
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,...args){
      if(this.canvas.id==='map'&&text.startsWith('Course leaves'))window.crossing=text
      return fillText.call(this,text,...args)
    }
  })
  const crossingText=async()=>{
    await p.clock.runFor(50)
    return p.evaluate(()=>window.crossing)
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await p.focus('#continueCareer')
    row.hint=await p.innerText('#menuHint')
    if(leaving){
      const credit=holdCue+' · '+(brake?brakeHold:107)+' / 210 s'
      assert.ok(row.hint.includes(credit))
      await use('#continueCareer')
      row.before=await read()
      assert.ok(row.before.task.includes(credit))
      row.crossing=await crossingText()
      assert.equal(row.crossing,process.argv.includes('--prior-course')||process.argv.includes('--prior-hold')?'':'Course leaves in '+(brake?1051-brakeTime:1)+' s')
      await shot('inside')
      if(brake){
        const old=process.argv.includes('--prior-stop')||process.argv.includes('--prior-course')
        const start=await stored()
        await use('#speedEdit')
        const stop=p.locator('#bell0')
        row.stop=await stop.innerText()
        if(!old){
          assert.ok(row.stop.includes(late?'Outside in 15 s':'≥57 m inside'),row.stop)
          assert.ok(await p.locator('#speedControls [data-bell]').evaluateAll(bells=>bells.every(b=>{
            const name=b.firstElementChild.getBoundingClientRect()
            return name.right<=(b.querySelector('small:not([hidden])')||b.querySelector('i')).getBoundingClientRect().left+1&&b.scrollHeight<=b.clientHeight+1
          })))
          assert.ok(await stop.evaluate(b=>{
            const text=b.querySelector('small'),r=b.getBoundingClientRect()
            return text.scrollHeight<=b.clientHeight&&text.scrollWidth<=text.clientWidth+1&&
              b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
          }))
        }
        await shot('preview')
        await p.keyboard.press('Escape')
        assert.deepEqual(await read(),row.before)
        assert.equal(await stored(),start)
        await use('#speedEdit')
        await use('#speedControls [data-bell="0"]')
        if(await p.isVisible('#speedControls [data-bell="0"]'))await p.keyboard.press('Escape')
        assert.equal(await p.inputValue('#speed'),'0')
        assert.equal(await crossingText(),late?'Course leaves in 15 s':'')
        assert.equal((await read()).task,row.before.task)
        await shot('braking')
        await p.keyboard.press('Escape')
        await use('[data-act=leaveCareer]')
        await use('[data-act=saveCaptainExit]')
        await p.waitForSelector('#continueCareer:visible')
        row.saved=hash(await stored())
        await p.reload()
        await use('#continueCareer')
        assert.equal(await crossingText(),late?'Course leaves in 15 s':'')
        assert.equal(await p.inputValue('#speed'),'0')
        if(late){
          await use('#top [data-act=pause]')
          for(let t=1;t<=15;t++){
            if(await p.isVisible('#top [data-act=pause].active'))await use('#top [data-act=pause]')
            await p.clock.fastForward(1000)
          }
          row.after=await read()
          assert.equal(row.after.clock,clock(1055))
          assert.match(row.after.task,/West exit circle · 0 \/ 210 s/)
          await shot('outside')
          return
        }
        for(let i=0;i<6&&await p.innerText('[data-act=rate]')!=='32×';i++)await p.keyboard.press('t')
        for(let i=0;i<20&&!await p.isVisible('#nextWar');i++){
          if(await p.isVisible('#top [data-act=pause].active'))await use('#top [data-act=pause]')
          await p.clock.fastForward(1000)
        }
        await p.waitForSelector('#nextWar:visible')
        await shot('port')
        const packet=await stored()
        row.port=hash(packet)
        const slot=loadCaptain({getItem:()=>packet})
        assert.equal(slot.reports[0].time,1153)
        return
      }
      await use('#top [data-act=pause]')
      await p.clock.fastForward(1000)
      if(!await p.isVisible('#top [data-act=pause].active'))await use('#top [data-act=pause]')
      row.after=await read()
      await shot('outside')
      assert.equal(row.after.clock,clock(1051))
      assert.equal(await crossingText(),'')
      assert.match(row.after.task,/West exit circle · 0 \/ 210 s/)
      assert.equal(row.after.job,'Sonar report in 11 s')
      assert.deepEqual(row.after.helm,row.before.helm)
      await p.keyboard.press('Escape')
      await use('[data-act=leaveCareer]')
      await use('[data-act=saveCaptainExit]')
      await p.waitForSelector('#continueCareer:visible')
      const saved=await stored()
      row.saved=hash(saved)
      const restored=loadCaptain({getItem:()=>saved}).replay.state
      assert.equal(restored.battle.plan.seconds,0)
      assert.ok(Math.hypot(restored.x-restored.goal.x,restored.y-restored.goal.y)>restored.goal.radius)
      await p.reload()
      await use('#continueCareer')
      assert.deepEqual(await read(),row.after)
      return
    }
    assert.match(row.hint,/West exit selected\nEast exit booked for Sable/)
    assert.ok(row.hint.includes(holdCue+' · 209 / 210 s'))
    if(!baseline)assert.match(row.hint,/209 \/ 210 s to end patrol via West exit/)
    await shot('start')
    await use('#continueCareer')
    row.before=await read()
    await shot('holding')
    assert.ok(row.before.task.includes(holdCue))
    assert.ok(await p.locator('#patrolTaskNow').evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.bottom<document.querySelector('#chartTools').getBoundingClientRect().top&&
        el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1
    }))
    assert.match(row.before.task,/West exit.*209 \/ 210 s/)
    assert.equal(row.before.clock,'19:12')
    assert.equal(row.before.job,'Sonar report in 12 s')
    assert.ok(row.before.paused)
    await use('#patrolTaskNow')
    row.orders=await p.innerText('#orderDetails')
    await shot('orders')
    await use('#deskClose')
    for(const action of ['escape',switching?'confirmPassage':'close']){
      await p.keyboard.press('q')
      const panel=p.locator('#panel[open] #passageReview')
      await panel.waitFor()
      row.review=await panel.innerText()
      row.cost=await panel.locator('.holdCost').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return {text:el.innerText,visible:[r.top+1,r.bottom-1].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))}
      })
      console.log(id,action,row.cost)
      assert.match(row.cost.text,/209 s held.*1 s left/)
      await shot('review')
      if(!baseline)assert.ok(row.cost.visible)
      await p.clock.fastForward(3000)
      if(action==='escape')await p.keyboard.press('Escape')
      else await use('#passageReview [data-act='+action+']')
      await panel.waitFor({state:'hidden'})
      await p.clock.fastForward(50)
      assert.equal(await stored(),raw)
      if(action!=='confirmPassage')assert.deepEqual(await read(),row.before)
    }
    row.after=await read()
    if(switching)assert.match(row.after.task,/East exit circle · 0 \/ 90 s/)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await stored()
    row.saved=hash(saved)
    const replay=x=>loadCaptain({getItem:()=>x}).replay
    const {state:s,inputs}=replay(saved),prior=replay(raw)
    if(!switching)assert.equal(saved,raw)
    else assert.deepEqual(inputs,[...prior.inputs,[1152,'selectExit',null]])
    assert.deepEqual(s.battle.exitBooking,{lane:'main',time:0})
    assert.equal(s.battle.plan.seconds,switching?0:209)
    assert.deepEqual(s.battle.observation,prior.state.battle.observation)
    assert.equal(s.deadline,prior.state.deadline)
    assert.deepEqual(row.before.helm,row.after.helm)
    await p.reload()
    await p.focus('#continueCareer')
    row.reloadHint=await p.innerText('#menuHint')
    await shot('continue')
    await use('#continueCareer')
    assert.deepEqual(await read(),row.after)
    await use('#patrolTaskNow')
    row.reloadOrders=await p.innerText('#orderDetails')
    for(const text of [row.hint,row.reloadHint,row.orders,row.reloadOrders]){
      assert.match(text,/Return deadline · 23 h 40 min 48 s remaining/)
      assert.match(text,/Sonar report in 12 s/)
    }
    for(const text of [row.orders,row.reloadOrders]){
      assert.match(text,/East exit · Booked for Sable · Hold 90 s\nOpen/)
      assert.match(text,/West exit · Hold 210 s\nClear now · Bergen moving away/)
    }
    if(switching){
      assert.match(row.reloadHint,/East exit selected and booked for Sable/)
      assert.ok(!row.reloadHint.includes(holdCue))
    }else{
      assert.equal(row.reloadHint,row.hint)
      assert.equal(row.reloadOrders,row.orders)
    }
    await shot('restored')
    await use('#deskClose')
    await use('#top [data-act=pause]')
    await p.clock.fastForward(1000)
    if(switching){
      row.next=await read()
      assert.equal(row.next.clock,'19:13')
      assert.equal(row.next.job,'Sonar report in 11 s')
    }else{
      row.port=await p.innerText('#panel[open]')
      assert.match(row.port,/Intercept Kelda incomplete/)
      assert.match(row.port,/Returned via West exit/)
      assert.match(row.port,/06:19:13 UTC/)
    }
    await shot('next')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  const sizes=process.argv.includes('--laptop')?[[1280,720,100]]:[[1440,900,120],[1920,1080,150]]
  for(const size of sizes){
    if(shotBank){
      for(const kind of ['heavy','vls'])await run(...size,false,true,false,false,{kind,age:0})
      continue
    }
    if(reacquire){
      if(size[0]===1920)for(const kind of ['vls','single'])await run(...size,false,true,false,false,{kind,age:1})
      continue
    }
    if(leaving){await heldReturn(...size,false);continue}
    if(held){for(const change of [false,true])await heldReturn(...size,change);continue}
    if(crossing){await run(...size,true,true);await run(...size,true,true,false,true);continue}
    if(process.argv.includes('--outgoing')){
      for(const kind of ['vls','single'])for(const age of [0,1])await run(...size,false,true,false,false,{kind,age})
      continue
    }
    if(returning){
      for(const west of [false,true])await run(...size,west,true)
      continue
    }
    await run(...size,true,true,false,true)
    for(const west of [false,true])for(const pending of [false,true])await run(...size,west,pending)
    await run(...size,false,true,true)
    await run(...size,false,true,'assigned')
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
