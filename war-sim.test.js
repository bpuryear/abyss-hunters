import {warReport,displacement,warInventory} from './war-patrol.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {patrolTask} from './patrol-task.js'
import {warHint} from './captain-flow.js'
import {careerTask} from './captain-watch.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {available} from './breakwater.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {watchView} from './watch-view.js'

function patrol(mission,seed=7,sunk=[],heavySpent=false){
  const args=[mission,!!sunk.length,seed,false,false,false,false,sunk,heavySpent]
  const s=startCareerPatrol(...args)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
  }
  function wait(seconds){
    while(seconds-->0&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
  }
  function identify(id){
    for(let i=0;i<4&&!s.battle.seen164[id];i++){
      issue('survey','Sonar')
      wait(12)
    }
    assert.ok(watchView(s).contacts.some(v=>v.id===id))
    issue('select',id)
  }
  function launch(){
    issue('prepare','single')
    wait(4)
    issue('fire')
  }
  function reload(){
    const raw=encodeBattle(s,inputs)
    const replay=decodeBattle(raw,mission,args[1],...args.slice(3))
    assert.deepEqual(replay.state,s)
    assert.deepEqual(replay.inputs,inputs)
  }
  return {s,issue,wait,identify,launch,reload,inputs}
}

for(const [mission,id] of [['wolf','C04'],['raider','C05']]){
  test(mission+' protects traffic, requires an active report and replays both impacts through return',()=>{
    const {s,issue,wait,identify,launch,reload}=patrol(mission)
    assert.equal(careerTask(s).task,mission==='wolf'?'Sink Petrel':'Sink Kelda')
    assert.doesNotMatch(patrolTask(s).orders,/Optional target|Return at will/)
    assert.match(patrolTask(s).deadline,/^Or return · Hold East exit circle/)
    assert.ok(s.contacts.every(v=>!available(s,v)))
    for(const v of s.contacts)if(v.role!=='Traffic')identify(v.id)
    assert.deepEqual(s.contacts.filter(v=>available(s,v)).map(v=>v.id).sort(),['C04','C05'])
    identify(id)
    launch()
    wait(15)
    reload()
    wait(21)
    if(id==='C04')assert.equal(s.battle.incoming.phase,'possible')
    else assert.match(careerTask(s).deadline,/Counterstrike/)
    launch()
    wait(36)
    assert.equal(s.battle.secured,s.time)
    assert.match(careerTask(s).task,/sunk/)
    assert.deepEqual(s.contacts.filter(v=>available(s,v)).map(v=>v.id),[id==='C04'?'C05':'C04'])
    wait(180)
    assert.match(careerTask(watchView(s)).task,/sunk/)
    assert.match(patrolTask(watchView(s)).deadline,/^Return · Hold East exit circle/)
    issue('guide')
    while(!s.result&&!s.battle.plan.seconds)wait(1)
    assert.equal(patrolTask(watchView(s)).task,'Returning via '+s.goal.name)
    assert.doesNotMatch(preview(s),/incomplete/)
    wait(2000)
    assert.equal(s.result,'win')
    assert.equal(s.battle.ammo,4)
    assert.ok(s.battle.lastOwn<0)
    reload()
  })
}

test('a secondary sinking earns tonnage without completing Intercept Kelda on return',()=>{
  const {s,issue,wait,identify,launch,reload}=patrol('raider')
  identify('C04')
  for(let i=0;i<2;i++){
    launch()
    wait(36)
  }
  issue('guide')
  while(!s.result&&!s.battle.plan.seconds)wait(1)
  assert.deepEqual(warReport(s).sunk,['C04'])
  assert.equal(patrolTask(watchView(s)).task,'Return with assignment incomplete')
  assert.match(preview(s),/Intercept Kelda incomplete/)
  reload()
})

test('a delayed follow-up permits a single counterstrike, even after the report expires',()=>{
  const {s,issue,wait,identify,launch,reload}=patrol('raider')
  identify('C05')
  wait(150)
  launch()
  wait(89)
  assert.equal(s.battle.selected,null)
  assert.match(careerTask(watchView(s)).deadline,/Counterstrike in 00:01/)
  assert.ok(s.battle.lastOwn<0)
  wait(1)
  assert.equal(s.battle.lastOwn,s.time)
  assert.equal(available(s,s.contacts.find(v=>v.id==='C05')),false)
  reload()
})

test('independent patrol can sink both ships and prior losses stay absent from the next watch',()=>{
  const {s,issue,wait,identify,launch,reload}=patrol('sweep',8)
  for(const id of ['C04','C05']){
    identify(id)
    for(let i=0;i<2;i++){
      launch()
      wait(36)
    }
  }
  assert.equal(s.contacts.filter(v=>v.loss===2).length,2)
  reload()
  const next=patrol('sweep',10,['C04'])
  assert.ok(!next.s.contacts.some(v=>v.id==='C04'))
  const view=patrolTask(watchView(next.s))
  assert.equal(view.task,'Free patrol · Return at will')
  assert.match(view.orders,/Optional target · Kelda/)
  assert.doesNotMatch(view.orders,/Petrel/)
  next.identify('C05')
  next.reload()
})

test('return remains open without engagement and the war patrol ends at one day',()=>{
  const {s,issue,wait,reload}=patrol('wolf')
  issue('selectExit')
  issue('guide')
  wait(3000)
  assert.equal(s.goal.name,'West exit')
  assert.equal(s.result,'win')
  assert.equal(s.battle.secured,undefined)
  reload()
  const late=patrol('sweep')
  late.s.time=86399
  late.wait(1)
  assert.equal(late.s.result,'loss')
  assert.match(late.s.reason,/overdue/)
})

test('heavy preparation waits for explicit launch on the original contact, survives saves and consumes one round',()=>{
  const {s,issue,wait,identify,reload}=patrol('sweep')
  const b=s.battle
  assert.equal(order(s,'prepare','heavy'),false)
  identify('C05')
  assert.equal(order(s,'fire'),false)
  issue('prepare','heavy')
  assert.equal(order(s,'prepare','single'),false)
  wait(23)
  assert.equal(order(s,'fire'),false)
  reload()
  wait(1)
  assert.equal(b.cue,'tubeReady')
  assert.equal(b.ammo,6)
  assert.equal(b.career.heavySpent,false)
  reload()
  identify('C04')
  assert.equal(order(s,'fire'),false)
  assert.equal(b.pending,0)
  issue('select','C05')
  issue('fire')
  assert.equal(b.prepared,undefined)
  assert.equal(b.career.heavySpent,true)
  assert.equal(b.ammo,5)
  reload()
  wait(36)
  assert.equal(s.contacts.find(v=>v.id==='C05').loss,2)
  issue('select','C04')
  assert.equal(order(s,'prepare','heavy'),false)
  issue('prepare','single')
  reload()
  const next=patrol('wolf',7,['C05'],true)
  next.identify('C04')
  assert.equal(order(next.s,'prepare','heavy'),false)
  next.launch()
  next.reload()
})

test('manual cancellation and expiry both retain the heavy upgrade, including same-tick reacquisition',()=>{
  const {s,issue,wait,identify,reload}=patrol('raider')
  identify('C05')
  issue('prepare','heavy')
  wait(24)
  issue('prepare','cancel')
  assert.equal(order(s,'fire'),false)
  wait(132)
  issue('prepare','heavy')
  wait(12)
  issue('survey','Sonar')
  wait(12)
  assert.equal(s.battle.seen164.C05,true)
  assert.equal(s.battle.prepared,undefined)
  assert.equal(s.battle.career.heavySpent,false)
  assert.equal(s.battle.ammo,6)
  identify('C05')
  assert.equal(order(s,'fire'),false)
  issue('prepare','heavy')
  reload()
})

test('single preparation cannot launch early or fire on its own, and other modes reject preparation',()=>{
  const {s,issue,wait,identify,reload}=patrol('wolf')
  assert.equal(order(startCareerPatrol('explore'),'prepare','single'),false)
  identify('C04')
  assert.equal(order(s,'prepare','invalid'),false)
  issue('prepare','single')
  wait(3)
  assert.equal(order(s,'fire'),false)
  wait(1)
  assert.equal(s.battle.cue,'tubeReady')
  wait(5)
  assert.equal(s.battle.pending,0)
  assert.equal(s.battle.ammo,6)
  issue('fire')
  assert.equal(order(s,'prepare','heavy'),false)
  assert.equal(order(s,'prepare','cancel'),false)
  assert.equal(s.battle.ammo,5)
  reload()
})

test('Lynn · VLS damage leaves the warning up until the follow-up sinking',()=>{
  const {s,issue,wait,identify,launch,reload}=patrol('raider')
  identify('C05')
  issue('prepare','vls')
  wait(8)
  issue('fire')
  wait(24)
  assert.equal(s.time,44)
  assert.deepEqual(careerTask(watchView(s)),{task:'Sink Kelda',deadline:'Counterstrike in 01:06'})
  launch()
  wait(35)
  assert.match(careerTask(s).deadline,/00:27/)
  reload()
  wait(1)
  assert.equal(s.time,84)
  assert.equal(s.log.filter(line=>line.includes('Counterstrike prevented')).length,1)
  assert.doesNotMatch(careerTask(s).deadline,/Counterstrike/)
  reload()
})

for(const delay of [50,51]){
  test('Watch credits prevention only through the counterstrike tick · delay '+delay,()=>{
    const {s,wait,identify,launch,reload}=patrol('raider')
    identify('C05')
    launch()
    wait(delay)
    launch()
    wait(36)
    assert.equal(s.battle.secured,s.time)
    assert.equal(s.battle.lastOwn===106,delay===51)
    assert.equal(s.log.some(line=>line.includes('Counterstrike prevented')),delay===50)
    reload()
  })
}

test('a second sinking cannot clear the first contact’s pending counterstrike',()=>{
  const {s,issue,wait,identify,reload}=patrol('sweep')
  identify('C04')
  identify('C05')
  issue('prepare','vls')
  wait(8)
  issue('fire')
  wait(24)
  issue('select','C04')
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  wait(36)
  assert.equal(s.battle.secured,s.time)
  assert.deepEqual(careerTask(s),{task:'Sink Kelda',deadline:'Counterstrike in 00:06'})
  assert.ok(!s.log.some(line=>line.includes('Counterstrike prevented')))
  wait(6)
  assert.equal(s.battle.lastOwn,s.time)
  reload()
})

test('free patrol leaves engagement optional through departure, exit change and return',()=>{
  const {s,issue,wait,reload}=patrol('sweep')
  for(const exit of ['East','West']){
    if(exit==='West')issue('selectExit')
    const view=patrolTask(watchView(s))
    assert.equal(view.task,'Free patrol · Return at will')
    assert.match(view.orders,/Optional targets · Petrel or Kelda/)
    assert.doesNotMatch(view.orders,/objective incomplete/)
    assert.equal(view.deadline,'Return · Hold '+exit+' exit circle · 0 / '+s.goal.hold+' s')
  }
  issue('guide')
  while(!s.result&&!s.battle.plan.seconds)wait(1)
  assert.equal(patrolTask(watchView(s)).task,'Returning via West exit')
  assert.doesNotMatch(preview(s),/incomplete/)
  wait(3000)
  assert.equal(s.result,'win')
  assert.equal(s.battle.ammo,6)
  assert.deepEqual(s.battle.career.engagements,[])
  reload()
})

test('Ames reloads a new survey across Kelda expiry without a new track or duplicate credit',()=>{
  const {s,identify,issue,wait,inputs:orders}=patrol('raider')
  identify('C05')
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  wait(144)
  issue('survey','Sonar')
  wait(11)
  assert.equal(s.time,191)
  assert.equal(s.battle.reportUntil.C05,192)
  const raw=encodeBattle(s,orders)
  assert.equal(JSON.parse(raw)[0],117)
  assert.equal(decodeBattle(raw),null)
  assert.equal(decodeBattle(raw,'free'),null)
  const {state,inputs}=decodeBattle(raw,'raider')
  step(state)
  respond(state)
  const b=state.battle
  assert.equal(b.selected,null)
  assert.equal(b.seen164.C05,undefined)
  assert.equal(b.reportUntil.C05,undefined)
  assert.deepEqual(b.reports166.map(r=>[r.time,r.name]),[[192,'Tern'],[12,'Kelda']])
  assert.deepEqual(warReport(state).sunk,['C05'])
  assert.equal(displacement(warReport(state).sunk),8400)
  step(state)
  respond(state)
  assert.deepEqual(decodeBattle(encodeBattle(state,inputs),'raider').state,state)
})

test('a damaged survivor remains eligible for a new report',()=>{
  const {s,identify,launch,issue,wait,reload}=patrol('raider')
  identify('C05')
  launch()
  wait(180-s.time)
  issue('survey','Sonar')
  wait(12)
  assert.equal(s.battle.reportUntil.C05,372)
  assert.deepEqual(warReport(s).damaged,['C05'])
  reload()
})

for(const west of [false,true])test('wartime return credit follows the selected circle through reload · '+(west?'West':'East'),()=>{
  const {s,issue,wait,reload}=patrol('raider')
  if(west)issue('selectExit')
  issue('guide')
  wait(west?1152:748)
  issue('survey','Sonar')
  const earned=west?209:11
  assert.equal(s.battle.plan.seconds,earned)
  const view=patrolTask(watchView(s))
  assert.equal(view.task,'Return with assignment incomplete')
  assert.match(preview(s),/Intercept Kelda incomplete/)
  assert.ok(preview(s).includes('to end patrol via '+s.goal.name))
  assert.equal(view.deadline,s.goal.name+' · Leaving circle resets hold · '+earned+' / '+(earned+1)+' s')
  reload()
  issue('selectExit')
  assert.equal(s.battle.plan.seconds,0)
  assert.doesNotMatch(preview(s),/incomplete|to end patrol via/)
  assert.equal(patrolTask(watchView(s)).deadline,'Or return · Hold '+s.goal.name+' circle · 0 / '+s.goal.hold+' s')
  wait(1)
  assert.ok(!s.result)
  reload()
})

for(const kind of ['single','heavy','vls'])test(kind+' reports stay separate from Sonar and track expiry',()=>{
  const {s,issue,wait,identify,reload}=patrol('raider')
  identify('C05')
  issue('prepare',kind)
  wait(191-s.time)
  issue('fire')
  issue('survey','Sonar')
  const name=kind==='vls'?'VLS in flight':'Your torpedo'
  const delay=kind==='vls'?24:36
  for(const [elapsed,target] of [[0,'Kelda'],[1,'Track expired']]){
    wait(elapsed)
    const before=structuredClone(s)
    for(const state of [s,watchView(s)]){
      const view=patrolTask(state)
      assert.equal(view.next,'Sonar report in '+(12-elapsed)+' s')
      assert.ok(view.orders.includes(name+' · '+target+' · Report in '+(delay-elapsed)+' s'),view.orders)
      assert.doesNotMatch(view.orders,/Impact in|Confirmed sunk/)
    }
    assert.deepEqual(s,before)
    reload()
  }
  wait(delay-1)
  assert.equal(s.battle.pending,0)
  assert.ok(!patrolTask(s).orders.includes(name+' · '))
  reload()
})

const preview=s=>warHint({career:{name:'Reid'},replay:{state:s}})

for(const station of ['Sonar','Periscope','Radar','Visual','Track']){
  test(station+' keeps its own countdown while a neutral is inspected',()=>{
    const {s,issue,wait,identify,reload}=patrol('raider')
    if(station==='Track'){
      identify('C05')
      issue('updateContact','C05')
    }else issue('survey',station)
    issue('select','P8')
    const label=station==='Track'?'Kelda · Track update':station+' report'
    for(const seconds of [12,1]){
      const text=label+' in '+seconds+' s'
      const view=patrolTask(watchView(s))
      assert.equal(view.next,text)
      assert.ok(view.orders.includes(text))
      assert.ok(preview(s).includes(text))
      assert.doesNotMatch(preview(s),/Royal Viking Star/)
      reload()
      wait(seconds===12?11:1)
    }
    assert.equal(s.battle.observation,null)
    assert.equal(s.battle.reports166[0].station,station)
    assert.equal(s.battle.selected,'P8')
    assert.ok(!preview(s).includes(label+' in '))
    reload()
  })
}

test('A withdrawn contact name cannot escape through a pending update',()=>{
  const {s,issue,identify}=patrol('raider')
  identify('C05')
  issue('updateContact','C05')
  delete s.battle.seen164.C05
  for(const state of [s,watchView(s)]){
    assert.equal(patrolTask(state).next,'Track update in 12 s')
    assert.doesNotMatch(preview(state),/Kelda · Track update/)
  }
})

test('Continue distinguishes simultaneous closures from Sable’s booking',()=>{
  const {s,issue,wait,reload}=patrol('raider')
  issue('bookExit')
  assert.match(preview(s),/East exit selected and booked for Sable/)
  assert.equal(preview(s).match(/East exit/g).length,1)
  issue('selectExit')
  issue('guide')
  wait(900)
  issue('survey','Sonar')
  reload()
  assert.match(preview(s),/Chart and timers paused/)
  assert.match(preview(s),/West exit selected · Hold blocked · Convoy · Bergen in circle/)
  assert.match(preview(s),/East exit booked for Sable · Closed · Crossing traffic · 4 s left/)
  wait(4)
  assert.doesNotMatch(preview(s),/Crossing traffic/)
  assert.match(preview(s),/Bergen in circle/)
  assert.match(preview(s),/Sonar report in 8 s/)
  reload()
})

test('West arrival earns nothing while Bergen occupies the circle, including on reload',()=>{
  const {s,issue,wait,reload}=patrol('raider')
  const hud=()=>patrolTask(watchView(s))
  issue('selectExit')
  issue('guide')
  wait(854)
  assert.equal(hud().deadline,'Or return · Hold West exit circle · 0 / 210 s')
  wait(1)
  assert.equal(hud().deadline,'West exit · Hold blocked')
  wait(88)
  assert.ok(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)
  assert.equal(hud().deadline,'West exit · Hold blocked')
  assert.match(hud().orders,/Bergen in circle/)
  assert.match(preview(s),/Hold blocked · Convoy · Bergen in circle/)
  assert.match(hud().orders,/You may return with the objective incomplete/)
  assert.equal(s.battle.plan.seconds,0)
  issue('survey','Sonar')
  reload()
  wait(1)
  assert.equal(hud().deadline,'West exit · Leaving circle resets hold · 1 / 210 s')
  assert.equal(hud().next,'Sonar report in 11 s')
  assert.doesNotMatch(preview(s),/blocked|Bergen/i)
  assert.match(preview(s),/Leaving circle resets hold · 1 \/ 210 s/)
  reload()
})

test('Entry on the inclusive edge is distinct from an earned second and a hidden closure',()=>{
  const {s}=patrol('raider')
  const hud=()=>patrolTask(watchView(s))
  s.x=s.goal.x+s.goal.radius
  s.y=s.goal.y
  assert.equal(hud().deadline,'East exit · In circle · 0 / 210 s')
  s.x+=.01
  assert.equal(hud().deadline,'Or return · Hold East exit circle · 0 / 210 s')
  s.battle.sweep={lane:'main',holding:true,clear:124,done:false}
  assert.equal(hud().deadline,'East exit · Hold blocked')
  assert.match(hud().orders,/Clearance unknown/)
  assert.doesNotMatch(hud().orders,/Tern|124/)
  assert.match(preview(s),/East exit selected · Hold blocked · Clearance unknown/)
  assert.doesNotMatch(preview(s),/Tern|124/)
  s.battle.sweep.lane='alternate'
  assert.doesNotMatch(preview(s),/Blocked|Tern|124/)
  assert.equal(hud().deadline,'Or return · Hold East exit circle · 0 / 210 s')
})

test('Heavy is shared across patrols and spent only at launch',()=>{
  const {s,identify,issue,wait,reload}=patrol('raider')
  const b=s.battle
  assert.match(warInventory(b,true),/Weapons → Heavy · 1\slaunch\sacross\sboth\spatrols/)
  issue('chooseRound','heavy')
  identify('C05')
  issue('prepare','heavy')
  issue('prepare','cancel')
  assert.equal(b.ammo,6)
  assert.match(warInventory(b),/Heavy upgrade available/)
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  assert.match(warInventory(b,true),/^5 torpedoes · 1 VLS round · Heavy upgrade spent$/)
  reload()
  const next=patrol('wolf',7,['C05']).s.battle
  assert.match(warInventory(next,true),/Weapons → Heavy · 1 upgrade left/)
  next.career.service={repairs:['C04']}
  assert.match(warInventory(next,true),/Heavy unused · No eligible target/)
  next.ammo=0
  for(const planning of [true,false]){
    assert.match(warInventory(next,planning),/Heavy unused · Needs 1 torpedo/)
    assert.match(warInventory({...b,ammo:0},planning),/Heavy upgrade spent/)
  }
})

test('leaving the selected circle resets earned time on the first outside tick',()=>{
  const {s,issue,wait,reload}=patrol('raider')
  const inside=()=>Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius
  issue('selectExit')
  issue('guide')
  wait(1000)
  assert.equal(s.battle.plan.seconds,57)
  issue('heading',90)
  issue('speed',28)
  wait(50)
  assert.ok(inside())
  assert.equal(s.battle.plan.seconds,107)
  assert.match(patrolTask(watchView(s)).deadline,/Leaving circle resets hold · 107 \/ 210 s/)
  assert.match(preview(s),/Leaving circle resets hold · 107 \/ 210 s/)
  reload()
  wait(1)
  assert.ok(!inside())
  assert.equal(s.battle.plan.seconds,0)
  assert.equal(s.goal.name,'West exit')
  assert.equal(patrolTask(watchView(s)).deadline,'Or return · Hold West exit circle · 0 / 210 s')
  assert.doesNotMatch(preview(s),/Leaving circle resets hold/)
  reload()
})
