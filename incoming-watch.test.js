import {updateCrew} from './patch-ui.js'
import {warHint} from './captain-flow.js'
import {watchView} from './watch-view.js'
import {full} from './integrity.js'
import {battleAdvice} from './launch-panel.js'
import {playBattleCues,threatCue} from './crew-audio.js'
import test from 'node:test'
import {incomingPass,incomingCall} from './incoming-watch.js'
import {watchEntries} from './watch-history.js'
import {addReport} from './watch-stamps.js'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'

const marks=b=>b.own.drive+b.own.helm+b.own.trim
const helm=s=>[s.targetHeading,s.targetDepth,s.targetSpeed]

function patrol({seed=7,delay=0,legacy=false}={}){
  const s=startCareerPatrol('wolf',false,seed)
  const b=s.battle,inputs=[[0,'ocean207-2',0,'manual']]
  if(legacy){delete b.passage.escortDuty;delete b.passage.petrel}
  if(legacy)delete b.incoming
  function until(time){
    while(s.time<time&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.time,time)
  }
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else assert.equal(order(s,key,value),true,key)
    record(inputs,s,key,value)
  }
  function reject(key){
    const before=structuredClone(s)
    assert.equal(order(s,key),false)
    assert.deepEqual(s,before)
    assert.throws(()=>encodeBattle(s,[...inputs,[s.time,key,null]]),/did not replay/)
  }
  function reload(){
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],legacy?108:seed===7?117:116)
    const replay=decodeBattle(raw,'wolf')
    assert.deepEqual(replay.inputs,inputs)
    assert.deepEqual(replay.state,s)
  }
  for(let i=0;i<4&&!b.seen164.C04;i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  assert.equal(b.seen164.C04,true)
  issue('select','C04')
  until(s.time+delay)
  issue('prepare','single')
  until(s.time+4)
  issue('fire')
  const firstOrder=b.weapon.id
  const hit=s.time+36
  until(hit-1)
  assert.ok(!b.incoming)
  until(hit)
  assert.equal(s.contacts.find(v=>v.id==='C04').loss,1)
  if(!legacy){
    assert.equal(b.incoming.phase,'possible')
    assert.equal(b.incoming.orderId,firstOrder)
  }
  return {s,b,hit,until,issue,reject,reload}
}

test('Petrel confirms at +42 and damages Sable once at +66, with distinct replayable IDs',()=>{
  const {b,hit,until,reject,reload}=patrol()
  const {id,orderId}=b.incoming
  assert.ok(id&&orderId)
  assert.notEqual(id,orderId)
  reload()
  until(hit+41)
  assert.equal(b.incoming.phase,'possible')
  reject('evade')
  until(hit+42)
  assert.equal(b.incoming.phase,'confirmed')
  reload()
  until(hit+65)
  assert.equal(b.incoming.phase,'confirmed')
  assert.ok(!b.incoming.damageId)
  assert.ok(b.lastOwn<0)
  assert.equal(marks(b),0)
  until(hit+66)
  assert.equal(b.incoming.phase,'hit')
  assert.equal(b.lastOwn,hit+66)
  assert.equal(marks(b),1)
  const {damageId}=b.incoming
  assert.ok(damageId)
  assert.equal(new Set([id,orderId,damageId]).size,3)
  reject('evade')
  reload()
  until(hit+120)
  assert.deepEqual([b.incoming.id,b.incoming.orderId,b.incoming.damageId],[id,orderId,damageId])
  assert.equal(marks(b),1)
  assert.equal(b.lastOwn,hit+66)
  reload()
})

test('Evade on confirmation keeps helm and prepared round, blocks firing for exactly 45 seconds',()=>{
  const {s,b,hit,until,issue,reject,reload}=patrol()
  issue('prepare','single')
  until(hit+42)
  const prepared=structuredClone(b.prepared),targets=helm(s)
  issue('evade')
  assert.equal(incomingCall(s)[0],'Sable evading · Torpedo incoming')
  assert.equal(incomingCall(s)[1],'You still steer · Launch hold 45s left. Launch is manual.')
  const guided={...s,battle:{...b,guided:true}}
  assert.equal(incomingCall(guided)[1],'Auto helm · Launch hold 45s left. Launch is manual.')
  assert.deepEqual(helm(s),targets)
  reject('evade')
  reject('fire')
  reload()
  until(hit+66)
  assert.equal(incomingCall(s)[0],'Torpedo missed Sable · No second pass')
  assert.ok(watchEntries(s,s.time,[]).lines.includes('Sonar · Incoming torpedo passed Sable. No new damage.'))
  assert.equal(incomingCall(s)[1],'Evade blocks Sable’s launches · 21s left. Launch is manual.')
  assert.equal(b.incoming.phase,'miss')
  assert.ok(!b.incoming.damageId)
  assert.ok(b.lastOwn<0)
  assert.equal(marks(b),0)
  reject('evade')
  reload()
  until(hit+86)
  assert.equal(incomingCall(s)[1],'Evade blocks Sable’s launches · 1s left. Launch is manual.')
  reject('fire')
  assert.deepEqual(b.prepared,prepared)
  assert.equal(b.ammo,5)
  until(hit+87)
  assert.equal(incomingCall(s),undefined)
  issue('fire')
  assert.equal(b.ammo,4)
  reload()
})

for(const offset of [41,42,43]){
  test('Petrel sinks at +'+offset+' relative to confirmation at +42',()=>{
    const {b,hit,until,issue,reload}=patrol()
    issue('prepare','single')
    until(hit+offset-36)
    issue('fire')
    until(hit+42)
    assert.equal(b.incoming.phase,offset<=42?'ended':'confirmed')
    until(hit+66)
    assert.equal(b.career.engagements[0].sunkAt,hit+offset)
    assert.equal(b.incoming.phase,offset<=42?'ended':'hit')
    assert.equal(marks(b),offset<=42?0:1)
    assert.equal(!!b.incoming.damageId,offset>42)
    reload()
  })
}

test('Last-second evasion preserves a launched follow-up even after the incoming miss',()=>{
  const {s,b,hit,until,issue,reload}=patrol()
  issue('prepare','single')
  until(hit+42)
  const {orderId}=b.incoming
  issue('fire')
  until(hit+65)
  assert.match(incomingCall(s)[1],/Evade within 1s.*Launched weapon continues/)
  issue('evade')
  assert.equal(b.pending,hit+78)
  assert.ok(b.weapon.id)
  assert.notEqual(orderId,b.weapon.id)
  assert.equal(b.incoming.orderId,orderId)
  reload()
  until(hit+66)
  assert.equal(b.incoming.phase,'miss')
  until(hit+78)
  assert.equal(b.career.engagements[0].sunkAt,hit+78)
  assert.equal(marks(b),0)
  assert.equal(b.ammo,4)
  reload()
})

test('Possible contact can end without confirmation, evasion or damage',()=>{
  const {s,b,hit,until,reject,reload}=patrol({seed:8})
  until(hit+41)
  assert.equal(b.incoming.phase,'possible')
  reload()
  until(hit+42)
  assert.equal(b.incoming.phase,'ended')
  assert.deepEqual(incomingCall(s),['Warning ended','No incoming torpedo confirmed.'])
  assert.deepEqual(threatCue(s),['sonarEnded','Incoming warning ended'])
  reject('evade')
  until(hit+43)
  assert.equal(threatCue(s),undefined)
  until(hit+90)
  assert.ok(!b.incoming.damageId)
  assert.ok(b.lastOwn<0)
  assert.equal(marks(b),0)
  reload()
})

test('Expired Petrel report leaves an independent warning and evasion window',()=>{
  const {b,hit,until,issue,reload}=patrol({delay:110})
  until(hit+42)
  assert.equal(b.selected,null)
  assert.equal(b.incoming.phase,'confirmed')
  reload()
  issue('evade')
  until(hit+66)
  assert.equal(b.incoming.phase,'miss')
  assert.ok(b.lastOwn<0)
  reload()
})

test('Version 108 retains the original +54 counterstrike and rejects Evade',()=>{
  const {b,hit,until,reject,reload}=patrol({legacy:true})
  until(hit+42)
  assert.ok(!Object.hasOwn(b,'incoming'))
  reject('evade')
  reload()
  until(hit+54)
  assert.equal(b.lastOwn,hit+54)
  until(hit+66)
  assert.equal(b.lastOwn,hit+54)
  assert.equal(marks(b),1)
  reload()
})

test('Exterior pass is absent before the close view and cannot change the outcome',()=>{
  const {s,b,hit,until,issue,reload}=patrol()
  until(hit+58)
  assert.equal(incomingPass(s,.99),null)
  until(hit+59)
  const initial=structuredClone(s)
  const path=incomingPass(s,.5)
  assert.equal(path.type,'torpedo')
  assert.equal(path.elapsed,.5)
  assert.deepEqual(s,initial)
  issue('evade')
  until(hit+66)
  const passing=incomingPass(s)
  assert.ok(passing.depth>s.depth+8)
  assert.ok(Math.hypot(passing.x-s.x,passing.y-s.y)>15)
  assert.equal(b.incoming.phase,'miss')
  reload()
  until(hit+72)
  assert.equal(incomingPass(s),null)
  until(hit+104)
  const events=b.incoming.history
  assert.equal(events.length,5)
  for(let i=0;i<40;i++)addReport(s,'Traffic')
  const history=watchEntries(s,s.time,[])
  for(const {time,line} of events){
    assert.equal(history.lines.filter((l,i)=>l===line&&history.times[i]===time).length,1)
  }
  assert.ok(!watchEntries(s,hit+40,[]).lines.includes(events[1].line))
})

for(const refresh of [false,true])test('Petrel track during launch hold · '+(refresh?'update keeps order':'expiry cancels order'),()=>{
  const {b,hit,until,issue,reject,reload}=patrol({delay:60})
  issue('prepare','single')
  until(hit+42)
  issue('evade')
  const expiry=b.reportUntil.C04
  assert.ok(expiry>hit+66&&expiry<b.incoming.resume)
  if(refresh)issue('updateContact','C04')
  until(expiry)
  assert.equal(!!b.prepared,refresh)
  reject('fire')
  reload()
  until(b.incoming.resume)
  assert.equal(b.ammo,5)
  if(refresh)issue('fire')
  else reject('fire')
  assert.equal(b.ammo,refresh?4:5)
  reload()
})

test('incoming alert survives a simultaneous ready tone without revealing the outcome',()=>{
  for(const evade of [false,true]){
    const {s,b,hit,until,issue,reload}=patrol()
    assert.deepEqual(threatCue(s),['sonarPossible','Possible incoming torpedo'])
    until(hit+1)
    assert.equal(threatCue(s),undefined)
    until(hit+38)
    issue('prepare','single')
    until(hit+41)
    assert.equal(threatCue(s),undefined)
    until(hit+42)
    assert.equal(b.cue,'tubeReady')
    assert.deepEqual(threatCue(s),['incoming','Incoming torpedo confirmed'])
    const heard=[],sound={cue:name=>heard.push(name)}
    assert.equal(playBattleCues(s,sound),'Incoming torpedo confirmed')
    assert.deepEqual(heard,['tubeReady','incoming'])
    if(evade)issue('evade')
    until(hit+43)
    assert.equal(threatCue(s),undefined)
    until(hit+66)
    assert.deepEqual(threatCue(s),evade?['torpedoPass','Torpedo passed Sable']:['torpedoHit','Torpedo hit Sable'])
    heard.length=0
    assert.equal(playBattleCues(s,sound),evade?'Torpedo passed Sable':'Torpedo hit Sable')
    assert.deepEqual(heard,[evade?'torpedoPass':'torpedoHit'])
    reload()
    until(hit+67)
    assert.equal(threatCue(s),undefined)
  }
})

function readAdvice(s){
  const {alert,lines}=battleAdvice(s)
  return [alert?.title,alert?.detail,...lines].join(' ')
}

for(const seed of [7,8])test('briefing waits for the crew to resolve a possible torpedo, seed '+seed,()=>{
  const {s,hit,until,issue,reload}=patrol({seed})
  until(hit+36)
  issue('prepare','single')
  until(hit+41)
  const view=()=>readAdvice(s)
  assert.match(view(),/Possible torpedo.*Unconfirmed.*Target Petrel/)
  assert.doesNotMatch(view(),/Evade within|ended|impact|missed/)
  until(hit+42)
  if(seed===8){
    assert.match(view(),/Warning ended.*No incoming torpedo confirmed/)
    until(hit+50)
    assert.doesNotMatch(view(),/Warning ended|Evade within/)
  }else{
    assert.match(view(),/Evade within 24s.*45s.*Ready to launch/)
    issue('evade')
    assert.match(view(),/Sable evading.*45s left.*Launch suspended/)
    until(hit+66)
    assert.match(view(),/missed Sable.*21s left/)
    until(hit+87)
    assert.match(view(),/Ready to launch/)
    assert.doesNotMatch(view(),/suspended|blocks fire|missed Sable/)
  }
  reload()
})

test('Evade compares the assigned track with launch release, including an exact tie',()=>{
  const {s,b,hit,until,issue}=patrol()
  until(hit+36)
  issue('prepare','single')
  until(hit+42)
  issue('select','P8')
  for(const left of [44,45,46]){
    const fields={},get=id=>fields[id]??={}
    b.reportUntil.C04=s.time+left
    updateCrew(s,{},get,get,null,true)
    assert.equal(fields.crewCost.textContent.includes('Launch stays manual.'),left>45)
    const before=structuredClone(s)
    const brief=readAdvice(s)
    assert.match(brief,/Target Petrel · Loaded · Reselect/)
    for(const text of [brief,incomingCall(s)[1],warHint({career:{name:'Reid'},replay:{state:watchView(s)}})]){
      assert.ok(text.includes(left<=45?'start Petrel update in Contacts within '+(left-13)+'s or the order cancels':'Evade now keeps the Petrel order'))
      assert.doesNotMatch(text,/P8/)
    }
    assert.deepEqual(s,before)
  }
  b.reportUntil.C04=s.time+45
  b.observation={id:'C04',station:'Track',until:s.time+12}
  assert.match(readAdvice(s),/Track update in progress/)
  b.observation.id='C05'
  assert.match(readAdvice(s),/Watch busy 12s.*Start Petrel update in Contacts within 32s/)
  b.reportUntil.C04=s.time+24
  assert.match(readAdvice(s),/Too late to update Petrel.*order cancels/)
  assert.doesNotMatch(readAdvice(s),/Start Petrel update/)
})

test('an overlapping repair decision takes precedence over Evade until skipped',()=>{
  const {s,b,hit,until}=patrol()
  until(hit+42)
  b.lastOwn=s.time
  b.own.latest='drive'
  b.own.drive=1
  s.deadline=s.time+10
  const before=structuredClone(s)
  const {alert,lines}=battleAdvice(s)
  assert.match(alert.title,/Drive patch · 10 s left/)
  assert.match(lines[0],/Incoming torpedo.*patch decision first/)
  assert.doesNotMatch(readAdvice(s),/Evade within/)
  assert.deepEqual(s,before)
  b.own.water=full-1
  assert.match(readAdvice(s),/Patch blocked · flood risk.*Skip or timeout/)
  assert.doesNotMatch(readAdvice(s),/Patch takes|Evade within/)
  assert.ok(order(s,'declinePatch'))
  assert.match(readAdvice(s),/Evade within/)
})

for(const renew of [false,true])test('Petrel at the last update second · '+(renew?'renew':'expire'),()=>{
  const {s,b,hit,until,issue,reject,reload}=patrol({delay:53})
  until(hit)
  issue('prepare','single')
  until(183)
  assert.equal(b.reportUntil.C04,228)
  issue('evade')
  assert.equal(b.incoming.resume,228)
  until(207)
  assert.equal(b.incoming.phase,'miss')
  assert.match(incomingCall(s)[1],/Start Petrel update in Contacts within 8s/)
  until(215)
  const preview=()=>warHint({career:{name:'Reid'},replay:{state:watchView(s)}})
  for(const text of [preview(),readAdvice(s),incomingCall(s)[1]])assert.match(text,/Start Petrel update in Contacts now/)
  if(renew)issue('updateContact','C04')
  until(216)
  if(!renew)assert.equal(order(s,'updateContact','C04'),false)
  for(const text of [preview(),readAdvice(s),incomingCall(s)[1]]){
    assert.match(text,renew?/Track update in progress/:/Too late to update Petrel/)
    assert.doesNotMatch(text,/Start Petrel update/)
  }
  reload()
  until(227)
  reject('fire')
  until(228)
  assert.equal(b.ammo,5)
  assert.equal(!!b.prepared,renew)
  if(renew)issue('fire')
  else reject('fire')
  assert.equal(b.ammo,renew?4:5)
  reload()
})

test('manual launch reminder requires a public order that survives Evade',()=>{
  const {s,b,hit,until,issue}=patrol()
  until(hit+36)
  issue('prepare','single')
  until(hit+42)
  issue('select','P8')
  issue('evade')
  const read=()=>incomingCall(watchView(s))[1]
  b.reportUntil.C04=s.time+46
  assert.match(read(),/Launch is manual/)
  b.reportUntil.C04--
  assert.match(read(),/Start Petrel update/)
  assert.doesNotMatch(read(),/Launch is manual/)
  b.reportUntil.C04++
  delete b.seen164.C04
  assert.doesNotMatch(read(),/Petrel|Launch is manual/)
  b.seen164.C04=true
  b.prepared=null
  assert.doesNotMatch(read(),/Petrel|Launch is manual/)
})
