import {reportFilter,watchEntries} from './watch-history.js'
import {addReport} from './watch-stamps.js'
import {battleAdvice} from './launch-panel.js'
import {threatCue} from './crew-audio.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {warHint} from './captain-flow.js'
import {patchCause} from './patch.js'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {warReport} from './war-patrol.js'
import {available} from './breakwater.js'

function patrol(fireAt=16){
  const s=startCareerPatrol('raider',false,7)
  const b=s.battle,inputs=[[0,'ocean207-2',0,'manual']]
  function until(time){
    while(s.time<time&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.time,time)
  }
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else {
      const accepted=order(s,key,value)
      if(key==='breakOff')assert.equal(accepted,true)
      else assert.notEqual(accepted,false,key)
    }
    record(inputs,s,key,value)
  }
  function reload(){
    const replay=decodeBattle(encodeBattle(s,inputs),'raider')
    assert.deepEqual(replay.state,s)
    assert.deepEqual(replay.inputs,inputs)
  }
  issue('survey','Sonar')
  until(12)
  assert.equal(b.seen164.C05,true)
  issue('select','C05')
  until(fireAt-4)
  issue('prepare','single')
  until(fireAt)
  issue('fire')
  assert.equal(b.pending,fireAt+36)
  assert.equal(b.career.engagements[0].enemyAt,undefined)
  return {s,b,until,issue,reload,inputs}
}

function outcome(b,result,time){
  assert.equal(b.response.outcome,result)
  assert.equal(b.response.at,time)
  assert.equal(b.career.engagements[0].enemyAt,undefined)
}

test('Tern serves one response before sailing for an exit, except on a preserved 110 replay',()=>{
  const raw='[110,7,52,[[0,"ocean207-2",0,"manual"],[0,"survey","Sonar"],[12,"select","C05"],[12,"prepare","single"],[16,"fire",null]],3148101423]'
  const old=decodeBattle(raw,'raider')
  assert.equal(encodeBattle(old.state,old.inputs),raw)
  assert.equal(old.state.battle.sweep.enter,2593)
  const {s,b,until,inputs,reload}=patrol()
  until(52)
  assert.deepEqual(inputs,old.inputs)
  assert.deepEqual(b.response,old.state.battle.response)
  assert.equal(b.passage.interrupted,52)
  assert.equal(JSON.parse(encodeBattle(s,inputs))[0],117)
  until(105)
  assert.ok(!b.sweep)
  assert.ok(!s.log.some(line=>line.includes('inbound ·')))
  reload()
  until(106)
  assert.equal(b.response.outcome,'hit')
  const pass=structuredClone(b.sweep)
  assert.ok(pass.enter>106)
  assert.deepEqual(s.logTimes.filter((_,i)=>s.log[i].includes('inbound ·')),[106])
  until(110)
  assert.deepEqual(b.sweep,pass)
  reload()
})

test('Break off opens on the damaging impact and locks weapons through return',()=>{
  const {s,b,until,issue,reload,inputs}=patrol()
  until(51)
  assert.equal(order(s,'breakOff'),false)
  assert.throws(()=>encodeBattle(s,[...inputs,[51,'breakOff',null]]))
  until(52)
  assert.deepEqual(warReport(s).damaged,['C05'])
  reload()
  issue('breakOff')
  outcome(b,'clear',52)
  assert.equal(order(s,'breakOff'),false)
  assert.throws(()=>encodeBattle(s,[...inputs,[52,'breakOff',null]]))
  reload()
  until(180)
  issue('survey','Sonar')
  until(192)
  assert.equal(b.seen164.C05,true)
  issue('select','C05')
  for(const kind of ['single','heavy','vls']){
    assert.equal(available(s,s.contacts.find(v=>v.id==='C05'),kind),false)
    assert.equal(order(s,'prepare',kind),false)
  }
  assert.equal(order(s,'fire'),false)
  issue('guide')
  while(!s.result&&s.time<2200)step(s)
  assert.equal(s.result,'win')
  assert.deepEqual(warReport(s).damaged,['C05'])
  assert.deepEqual(warReport(s).sunk,[])
  assert.equal(b.ammo,5)
  assert.ok(b.lastOwn<0)
  outcome(b,'clear',52)
  reload()
})

for(const time of [87,88,105]){
  test('Break off at '+time+' preserves helm and stores, and resolves once',()=>{
    const {s,b,until,issue,reload}=patrol()
    until(52)
    issue('prepare','heavy')
    until(time)
    assert.equal(b.prepared.readyAt,76)
    issue('heading',127)
    issue('speed',12)
    issue('depth',45)
    const helm=()=>[s.x,s.y,s.heading,s.speed,s.depth,s.targetHeading,s.targetSpeed,s.targetDepth,b.guided]
    const stores=()=>[b.ammo,b.career.heavySpent,b.vlsSpent,s.repairs]
    const before=helm(),stock=stores(),own=structuredClone(b.own)
    issue('breakOff')
    assert.deepEqual(helm(),before)
    assert.deepEqual(stores(),stock)
    assert.equal(b.prepared,undefined)
    assert.equal(order(s,'fire'),false)
    assert.equal(order(s,'breakOff'),false)
    if(time<88)outcome(b,'clear',time)
    else assert.equal(b.career.engagements[0].enemyAt,106)
    reload()
    until(105)
    assert.ok(!b.sweep)
    if(time>=88)assert.equal(b.response.outcome,undefined)
    until(106)
    outcome(b,time<88?'clear':'miss',time<88?time:106)
    until(150)
    assert.equal(!!b.sweep,time>=88)
    assert.ok(b.lastOwn<0)
    assert.deepEqual(b.own,own)
    assert.deepEqual(stores(),stock)
    reload()
  })
}

test('Continuing takes one breach at 106 and one kit to patch it',()=>{
  const {s,b,until,issue,reload}=patrol()
  until(105)
  assert.ok(b.lastOwn<0)
  reload()
  until(106)
  outcome(b,'hit',106)
  assert.equal(order(s,'breakOff'),false)
  assert.equal(b.lastOwn,106)
  assert.equal(b.own.drive,1)
  const kits=s.repairs
  issue('patch')
  until(135)
  assert.equal(b.patch.remaining,1)
  reload()
  until(136)
  assert.equal(b.patch.finished,136)
  assert.equal(b.own.drive,0)
  until(220)
  assert.equal(b.lastOwn,106)
  assert.equal(s.repairs,kits-1)
  outcome(b,'hit',106)
  reload()
})

for(const impact of [92,106,107]){
  test('Follow-up impact at '+impact+' respects counterstrike ordering',()=>{
    const {s,b,until,issue,reload}=patrol()
    until(impact-40)
    issue('prepare','single')
    until(impact-36)
    issue('fire')
    until(impact-1)
    assert.equal(!!b.sweep,impact>106)
    reload()
    until(impact)
    assert.deepEqual(warReport(s).sunk,['C05'])
    assert.ok(b.sweep)
    assert.equal(order(s,'breakOff'),false)
    until(110)
    outcome(b,impact<=106?'interrupted':'hit',Math.min(impact,106))
    assert.equal(b.lastOwn===106,impact===107)
    reload()
  })
}

test('Losing the target report leaves the response clock running',()=>{
  const {s,b,until,issue,reload}=patrol(166)
  until(192)
  assert.equal(b.selected,null)
  assert.equal(b.seen164.C05,undefined)
  until(202)
  assert.deepEqual(warReport(s).damaged,['C05'])
  reload()
  issue('breakOff')
  until(256)
  outcome(b,'clear',202)
  assert.ok(b.lastOwn<0)
  assert.equal(b.seen164.C05,undefined)
  reload()
})

test('Breaking off leaves a launched follow-up in flight',()=>{
  const {s,b,until,issue,reload}=patrol()
  until(52)
  issue('prepare','single')
  until(56)
  issue('fire')
  assert.match(preview(s),/Break off stops the escort attack. Helm unchanged. Weapons in flight continue/)
  issue('breakOff')
  assert.equal(b.pending,92)
  assert.equal(b.ammo,4)
  reload()
  until(106)
  assert.deepEqual(warReport(s).sunk,['C05'])
  outcome(b,'clear',56)
  assert.ok(b.lastOwn<0)
  reload()
})

test('Sonar ordered at 99 reports after the near miss, even across reload',()=>{
  const {b,until,issue,reload}=patrol()
  until(99)
  issue('survey','Sonar')
  issue('breakOff')
  until(105)
  reload()
  until(106)
  outcome(b,'miss',106)
  assert.equal(b.seen164.C06,undefined)
  assert.equal(b.observation.until,111)
  reload()
  until(111)
  assert.equal(b.reports166[0].id,'C06')
  assert.equal(b.reports166[0].time,111)
  assert.ok(b.lastOwn<0)
  reload()
})

test('106 journals retain the original counterstrike without a new decision',()=>{
  // Frozen at the selection in docs/evidence/sighting/sweep-initial.json.
  const raw='[106,7,12,[[0,"ocean207-2",0,"manual"],[0,"survey","Sonar"],[12,"select","C05"]],1366458590]'
  const {state:s,inputs}=decodeBattle(raw,'sweep')
  assert.equal(encodeBattle(s,inputs),raw)
  for(const [time,key,value] of [[12,'prepare','single'],[16,'fire',null]]){
    while(s.time<time)step(s)
    assert.equal(order(s,key,value),true)
    record(inputs,s,key,value)
  }
  while(s.time<52)step(s)
  assert.equal(s.battle.response,undefined)
  assert.equal(order(s,'breakOff'),false)
  while(s.time<106)step(s)
  assert.equal(s.battle.lastOwn,106)
  const next=encodeBattle(s,inputs)
  assert.equal(JSON.parse(next)[0],106)
  assert.deepEqual(decodeBattle(next,'sweep').state,s)
})

test('a crossing on the earlier Petrel incident keeps the escort committed',()=>{
  const s=startCareerPatrol('sweep'),b=s.battle
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  function wait(n){while(n--){step(s);respond(s)}}
  while(!b.seen164.C04||!b.seen164.C05){issue('survey','Sonar');wait(12)}
  issue('select','C04')
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  wait(36)
  assert.equal(b.passage.cause,'Tern reassigned')
  assert.ok(b.sweep&&!b.sweep.done)
  issue('select','C05')
  issue('prepare','single')
  wait(4)
  issue('fire')
  wait(36)
  assert.equal(b.response.outcome,'diverted')
  assert.equal(order(s,'breakOff'),false)
  wait(60)
  assert.ok(b.lastOwn<0)
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs),'sweep').state,s)
})

test('splash and harmless shock have separate anchored effects without a leak',()=>{
  const {s,b,until,issue,reload}=patrol()
  until(88)
  assert.equal(b.cue,'chargeSplash')
  assert.equal(b.response.splash.depth,0)
  const splash={...b.response.splash},scar=b.impactAt
  issue('breakOff')
  until(106)
  assert.equal(b.cue,'chargeMiss')
  assert.equal(b.impactAt,scar)
  const burst={...b.response.burst}
  assert.equal(burst.time,106)
  assert.ok(burst.depth>s.depth)
  until(107)
  assert.notEqual(b.cue,'chargeMiss')
  assert.deepEqual(b.response.splash,splash)
  assert.deepEqual(b.response.burst,burst)
  reload()
})

function preview(s){
  return warHint({career:{name:'Reid'},replay:{state:s}})
}

test('Continue changes the escort warning only when Sable hears the splash',()=>{
  const {s,until,issue}=patrol()
  until(51)
  assert.doesNotMatch(preview(s),/Depth charges|Break off/)
  until(52)
  assert.match(preview(s),/Depth charges · 54s · Break off stops the escort attack. Helm unchanged/)
  issue('prepare','heavy')
  until(87)
  assert.match(preview(s),/19s · Break off stops the escort attack. Helm unchanged. Cancels loaded order. Round kept/)
  until(88)
  assert.match(preview(s),/18s · Charges in the water. Break off prevents damage. Helm unchanged. Cancels loaded order. Round kept.*Break off blocks new launches until port/)
  issue('breakOff')
  assert.match(preview(s),/Breaking off · 18s to burst/)
  assert.doesNotMatch(preview(s),/Near miss|Break off blocks|hit Sable/)
  until(106)
  assert.match(preview(s),/Near miss/)
  until(114)
  assert.doesNotMatch(preview(s),/Near miss/)
  assert.match(preview(s),/Hold fire until port/)
})

test('A follow-up interrupts the charges without lifting the launch restriction',()=>{
  const {s,until,issue}=patrol()
  until(52)
  issue('prepare','single')
  until(56)
  issue('fire')
  until(88)
  assert.match(preview(s),/Weapons in flight continue/)
  issue('breakOff')
  until(92)
  assert.match(preview(s),/Escort response interrupted[\s\S]*Hold fire until port/)
  assert.match(battleAdvice(s).lines.join(' '),/Escort response interrupted.*Hold fire until port/)
})

test('Continue separates the current breach, unknown aircraft and confirmed hunt',()=>{
  const {s,b,until,issue}=patrol()
  until(106)
  assert.match(preview(s),/Depth charges hit Sable[\s\S]*Drive patch/)
  assert.equal(patchCause({...b,lastOwn:107}),'Sable')
  issue('patch')
  until(135)
  assert.doesNotMatch(preview(s),/Helicopter|hit Sable/)
  until(136)
  assert.match(preview(s),/Helicopter overhead · Intent unknown/)
  assert.doesNotMatch(preview(s),/hunting|Break off/)
  until(144)
  assert.match(preview(s),/Helicopter hunting submarines.*Break off blocks new launches until port/)
  assert.doesNotMatch(preview(s),/37s|Hold fire/)
  issue('breakOff')
  assert.match(preview(s),/Helicopter still hunting/)
  until(181)
  assert.match(preview(s),/Helicopter departed/)
  until(189)
  assert.doesNotMatch(preview(s),/Helicopter/)
  assert.match(preview(s),/Hold fire until port/)
})

test('Concurrent crew calls keep the two actions and clocks separate',()=>{
  const {s,b,until}=patrol()
  until(103)
  // Presentation fixture only. Do not depend on the encounter rolling both attacks.
  b.incoming={phase:'confirmed',confirmed:86}
  const hint=preview(s)
  assert.match(hint,/Incoming torpedo · Sable · Evade within 7s/)
  assert.match(hint,/Depth charges · 3s .*Break off blocks new launches until port/)
  assert.doesNotMatch(hint,/hit Sable|Near miss/)
})

test('early withdrawal leaves West clear of Tern while late withdrawal allows a later crossing',()=>{
  for(const time of [60,103]){
    const {s,b,until,issue,reload}=patrol()
    until(time)
    issue('breakOff')
    until(111)
    reload()
    until(2624)
    assert.ok(!b.sweep?.holding)
    until(2625)
    assert.equal(!!b.sweep?.holding,time===103)
    until(2772)
    if(time===60)assert.ok(!b.sweep)
    else{
      assert.equal(b.sweep.done,true)
      assert.equal(b.sweep.lane,'alternate')
      assert.deepEqual(s.logTimes.filter((_,i)=>s.log[i].includes('holds West exit.')),[2625])
      assert.deepEqual(s.logTimes.filter((_,i)=>s.log[i].includes('off station · West exit.')),[2772])
    }
    reload()
  }
})

test('splash and outcome captions follow public events exactly once',()=>{
  for(const withdraw of [60,103,null]){
    const {s,until,issue}=patrol()
    const calls=[]
    for(let t=17;t<=110;t++){
      until(t)
      if(t===withdraw)issue('breakOff')
      const cue=threatCue(s)
      if(cue)calls.push([t,...cue])
    }
    assert.deepEqual(calls,withdraw===60?[]:[
      [88,'chargeSplash','Depth charges splashing'],
      withdraw?[106,'chargeMiss','Depth charges missed Sable']:[106,'breach','Depth charges hit Sable']
    ])
  }
})

for(const [kind,label,time,phase] of [['heavy','Heavy torpedo',53,'preparation'],['vls','VLS',88,'loaded order'],['single','Single torpedo',56,'loaded order']]){
  test('Break off records the actual '+label+' order while inspecting traffic',()=>{
    const {s,b,until,issue,reload}=patrol()
    until(52)
    issue('prepare',kind)
    issue('select','P8')
    until(time)
    const receipt='Kelda · '+label+' · Break off cancelled '+phase+'. Round retained.'
    const stock=()=>[b.ammo,b.vlsSpent,b.career.heavySpent]
    const before=stock()
    issue('breakOff')
    assert.deepEqual(stock(),before)
    assert.equal(b.selected,'P8')
    assert.ok(!b.prepared&&!order(s,'breakOff')&&!order(s,'fire'))
    reload()
    assert.ok(battleAdvice(s).lines.includes(receipt))
    assert.ok(preview(s).includes(receipt))
    until(time+8)
    assert.ok(!preview(s).includes(receipt))
    reload()
    // Searching the name on the weapon station must include why it never fired.
    const matches=reportFilter(label+' Kelda')
    const recent=watchEntries(s,s.time,[])
    const history=recent.lines.filter((line,i)=>recent.times[i]>=52&&matches(line))
    assert.equal(history[0],receipt)
    assert.equal(history.filter(line=>line.startsWith('Preparing ')).length,1)
    assert.equal(history.filter(line=>line.includes('loaded. Select Kelda')).length,phase==='loaded order'?1:0)
    for(let i=0;i<40;i++)addReport(s,'Helm')
    assert.ok(!s.log.includes(receipt))
    const {times,lines}=watchEntries(s,s.time,[])
    assert.deepEqual(times.filter((_,i)=>lines[i]===receipt),[time])
    assert.equal(lines.filter(matches)[0],receipt)
  })
}
test('Break off preserves a launched shot without a retained round report',()=>{
  const {s,b,until,issue,reload}=patrol()
  until(52)
  issue('prepare','single')
  until(56)
  issue('fire')
  issue('breakOff')
  reload()
  assert.equal(b.committed,'C05')
  assert.equal(b.pending,92)
  assert.ok(!b.combatReports.some(e=>e.line.includes('Round retained')))
})
