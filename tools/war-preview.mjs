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
const compare=process.argv.includes('--compare')
const returning=compare||process.argv.includes('--return')
const baseline=process.argv.includes('--baseline')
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
  if(returning){
    order(state,'guide')
    record(inputs,state,'guide')
    assert.ok(state.battle.guided)
    while(state.time<1500&&!state.result&&state.battle.plan.seconds!==state.goal.hold-1){
      step(state)
      respond(state)
    }
    assert.equal(state.battle.plan.seconds,state.goal.hold-1)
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
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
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
    await p.goto(url)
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
    if(booked&&!baseline)assert.match(row.hint,/West exit selected · East exit booked/)
    else assert.doesNotMatch(row.hint,/booked/i)
    if(!flight){
      assert.match(row.hint,/VLS 1 ready/)
      assert.equal(row.hint.includes('Report in '),pending&&(!baseline||returning))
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
      assert.ok(row.hint.includes(vls?'VLS spent':baseline?'VLS 1 ready':'VLS 1 aboard'))
      row.weapon=await p.innerText('#wakeTitle')
      row.timer=await p.innerText('#wakePlan')
      row.follow=await p.isVisible('[data-act=trackWeapon]')
      console.log(row.weapon,row.timer,row.follow)
      assert.equal(row.follow,!age)
      assert.ok(row.weapon.endsWith(age?(baseline?'Report expired':'Track expired'):'Kelda'))
      assert.ok(row.timer.includes('00:'+seconds+' to report'))
      await p.click('#patrolTaskNow')
      row.orders=await p.innerText('#orderDetails')
      await shot('orders')
      for(const text of [row.hint,row.orders]){
        assert.ok(text.includes(sonar),text)
        assert.ok(text.includes(baseline?'Impact in '+seconds+' s':report),text)
        if(!baseline&&age)assert.doesNotMatch(text,/(Your torpedo|VLS in flight) · Kelda/)
      }
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      return
    }
    if(!baseline&&!damage&&!returning)assert.ok(row.task.includes('Stay inside '))
    if(returning){
      const {state:s}=loadCaptain({getItem:()=>raw}).replay
      assert.equal(row.clock,clock(s.time))
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      const credit='Stay in circle · '+s.battle.plan.seconds+' / '+s.goal.hold+' s'
      console.log(row.task,row.next)
      if(!baseline){
        assert.ok(row.hint.includes(credit))
        assert.ok(row.task.includes(credit))
      }
      assert.equal(row.next,'Report in 12 s')
      await shot('chart')
      if(compare){
        const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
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
            assert.ok(!task.includes('Stay in circle'))
          }
          await shot(action)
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
      assert.equal(row.next,damage?'Report in 2 s':'Report in 12 s')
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
      assert.match(row.orders,/Repair 60 s/)
      if(!baseline)assert.match(row.hint,/Report in 2 s · Workshop in 45 s · Repair 60 s · Stay stopped/)
      await shot('orders')
    }else if(damage){
      row.crew=await p.innerText('#crewCall')
      assert.match(row.crew,/Drive · Decide in 1s/)
      if(!baseline)assert.match(row.hint,/Drive patch.*1 s.*Report in 2 s/)
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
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
