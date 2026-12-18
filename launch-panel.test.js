import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchEntries} from './watch-history.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {battleAdvice,preparedSummary,updateLaunch} from './launch-panel.js'

function panel(s,scoping=false,key,paused=true,view){
  const fields={}
  const element=()=>({attributes:{},getAttribute(k){return this.attributes[k]},
    setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]}})
  function get(id){
    return fields[id]??={...element(),lastElementChild:element(),classList:{toggle(key,value){this[key]=value}}}
  }
  const before=structuredClone(s)
  updateLaunch(s,get,get,paused,false,scoping,key,view)
  assert.deepEqual(s,before)
  return fields
}

for(const kind of ['single','heavy','vls'])test(kind+' distinguishes inspection, launch authority, suspension and expiry',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  const until=t=>{while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  b.selected='C05'
  assert.ok(order(s,'prepare',kind))
  b.selected='P8'
  const round=kind==='vls'?'VLS':kind==='single'?'Single torpedo':'Heavy torpedo'
  assert.equal(preparedSummary(s),round+' · Target Kelda · Preparing · '+(b.prepared.readyAt-s.time)+' s left')
  const preparing=panel(s).ownWeapons
  assert.ok(preparing.classList.ordering&&!preparing.classList.ready)
  assert.match(preparing.lastElementChild.textContent,/^Prep \d+ s$/)
  assert.equal(preparing.lastElementChild.getAttribute('data-detail'),'Target · Kelda')
  assert.equal(preparing.lastElementChild.getAttribute('data-round'),round)
  until(b.prepared.readyAt)
  assert.equal(preparedSummary(s),round+' · Target Kelda · Loaded · Reselect to launch')
  const loaded=panel(s)
  assert.equal(loaded.weaponTarget.textContent,'Target · Kelda')
  assert.equal(loaded.contactToggle.lastElementChild.textContent,'Traffic')
  assert.equal(loaded.contactToggle.getAttribute('aria-label'),'Contacts · Traffic selected · Royal Viking Star · Observation only')
  assert.equal(loaded.contactToggle.lastElementChild.getAttribute('data-detail'),'Royal Viking Star')
  assert.equal(loaded.ownWeapons.lastElementChild.getAttribute('data-detail'),'Target · Kelda')
  assert.equal(loaded.ownWeapons.getAttribute('aria-label'),'Weapons · '+round+' · Loaded · Target Kelda · Reselect ship in Contacts')
  assert.equal(loaded.weaponWindow.textContent,'Track · '+(192-s.time)+' s left')
  assert.ok(loaded.ownWeapons.classList.ordering&&!loaded.ownWeapons.classList.ready)
  assert.equal(loaded.ownWeapons.lastElementChild.textContent,'Reselect ship')
  assert.equal(panel(s,true).ownWeapons.lastElementChild.textContent,'Reselect ship')
  assert.ok(loaded.fire.hidden&&loaded.fire.disabled&&!loaded.preparedContact.hidden)
  assert.equal(loaded.preparedContact.textContent,'Select Kelda and show Contacts')
  assert.equal(loaded.tubeNote.textContent,round+' loaded · Inspecting Royal Viking Star. Select Kelda to confirm. Camera stays put. Weapons stays open for launch.')
  const other=structuredClone(s)
  other.battle.selected='C04'
  other.battle.seen164.C04=true
  assert.match(panel(other).tubeNote.textContent,/Inspecting Petrel[.] Select Kelda to confirm/)
  delete other.battle.seen164.C04
  assert.doesNotMatch(panel(other).tubeNote.textContent,/Inspecting|Petrel/)
  other.battle.selected=null
  assert.match(panel(other).tubeNote.textContent,/loaded · Select Kelda to confirm/)
  assert.equal(panel(s,true).tubeNote.textContent,kind==='vls'?'VLS loaded · Reselect Kelda, then leave lens [F] to launch in Weapons':loaded.tubeNote.textContent)
  assert.ok(loaded.tubeMeter.hidden&&loaded.orderTrack.hidden)
  const urgent=structuredClone(s)
  urgent.battle.reportUntil.C05=s.time+13
  assert.equal(panel(urgent).weaponWindow.textContent,'Track · 13 s left')
  assert.match(panel(urgent).orderTrack.textContent,/Select Kelda, then choose Update in Contacts now · Takes 12 s · Order cancels at expiry/)
  urgent.battle.selected='C05'
  assert.match(panel(urgent).orderTrack.textContent,/To wait longer, choose Update in Contacts now/)
  assert.equal(panel(urgent).updateContact.textContent,'Update Kelda once · 12 s after resume')
  assert.equal(panel(urgent,false,'F',false).updateContact.textContent,'Update Kelda once · Takes 12 s')
  urgent.battle.incoming={phase:'confirmed',evaded:s.time,resume:s.time+14}
  assert.doesNotMatch(panel(urgent).orderTrack.textContent,/To wait longer/)
  urgent.battle.incoming=null
  urgent.battle.selected='P8'
  urgent.battle.observation={station:'Sonar',until:s.time+4}
  assert.match(panel(urgent).orderTrack.textContent,/Watch busy · 4 s/)
  urgent.battle.observation={station:'Track',id:'C05',until:s.time+12}
  assert.match(panel(urgent).orderTrack.textContent,/Updating Kelda · 12 s$/)
  assert.equal(panel(urgent).updateContact.textContent,'Updating Kelda · 12 s · Paused')
  assert.equal(panel(urgent,false,'F',false).updateContact.textContent,'Updating Kelda · 12 s')
  assert.ok(panel(urgent).updateContact.disabled)
  urgent.battle.observation=null
  urgent.battle.reportUntil.C05--
  assert.match(panel(urgent).orderTrack.textContent,/Too late to update · Order cancels at expiry/)
  assert.equal(order(s,'fire'),false)
  b.selected='C05'
  assert.equal(preparedSummary(s),round+' · Target Kelda · Ready to launch')
  const ready=panel(s)
  const lens=panel(s,true)
  assert.equal(lens.ownWeapons.lastElementChild.textContent,kind==='vls'?'Review only':'Ready')
  if(kind==='vls')assert.match(panel(s,true,'X').ownWeapons.getAttribute('aria-label'),/Loaded · Target Kelda · Review only · Leave lens \[X\] to launch in Weapons/)
  assert.equal(lens.fire.disabled,kind==="vls")
  assert.ok(!lens.standDown.hidden)
  if(kind==="vls")assert.equal(lens.fire.textContent,"VLS · Review only")
  assert.ok(ready.ownWeapons.classList.ordering&&ready.ownWeapons.classList.ready)
  assert.equal(ready.contactToggle.lastElementChild.textContent,'Kelda')
  assert.equal(ready.contactToggle.lastElementChild.getAttribute('data-detail'),undefined)
  assert.equal(ready.ownWeapons.getAttribute('aria-label'),'Weapons · '+round+' · Ready · Target Kelda')
  assert.equal(ready.ownWeapons.lastElementChild.textContent,'Ready')
  assert.ok(!ready.fire.hidden&&!ready.fire.disabled&&ready.preparedContact.hidden)
  // Isolate the crew hold without triggering a second encounter.
  const held=structuredClone(s)
  held.battle.incoming={phase:'confirmed',evaded:s.time,resume:s.time+11}
  for(const id of ['C05','P8']){
    held.battle.selected=id
    assert.equal(preparedSummary(held),round+' · Target Kelda · Loaded · Launch suspended')
    const ui=panel(held)
    assert.match(ui.tubeNote.textContent,/Sable evading .*loaded · Manual launch/)
    assert.ok(ui.tubeMeter.hidden)
    assert.ok(ui.ownWeapons.classList.ordering)
    assert.equal(ui.ownWeapons.lastElementChild.getAttribute('data-detail'),'Target · Kelda')
    assert.equal(ui.ownWeapons.lastElementChild.getAttribute('data-round'),round)
    assert.equal(ui.ownWeapons.lastElementChild.textContent,'Hold · 11s')
    assert.ok(ui.fire.disabled&&!ui.ownWeapons.classList.loaded&&!ui.ownWeapons.classList.ready)
  }
  held.battle.incoming.phase='miss'
  held.battle.reportUntil.C05=s.time+11
  assert.match(preparedSummary(held),/Track expires in 11 s/)
  const note=panel(held).tubeNote.textContent
  assert.match(note,/Evade launch hold/)
  assert.equal(panel(held).weaponWindow.textContent,'Track · 11 s left')
  assert.match(panel(held).orderTrack.textContent,/Order cancels at expiry/)
  assert.doesNotMatch(note,/evading|P8/i)
  held.battle.reportUntil.C05=s.time+25
  assert.ok(panel(held).orderTrack.hidden)
  held.battle.prepared.readyAt=s.time+1
  assert.match(panel(held).tubeNote.textContent,/preparing/)
  delete held.battle.prepared
  assert.match(panel(held).tubeNote.textContent,/No weapon prepared/)
  b.selected='P8'
  until(b.reportUntil.C05)
  assert.equal(preparedSummary(s),'')
  const expired=panel(s)
  assert.equal(expired.contactToggle.lastElementChild.textContent,'Traffic')
  assert.equal(expired.ownWeapons.lastElementChild.getAttribute('data-detail'),undefined)
  assert.equal(expired.ownWeapons.lastElementChild.getAttribute('data-round'),undefined)
  assert.equal(expired.ownWeapons.getAttribute('aria-label'),undefined)
  assert.ok(expired.weaponWindow.hidden)
  assert.ok(expired.preparedContact.hidden&&expired.fire.hidden)
  assert.ok(!expired.ownWeapons.classList.ordering)
  assert.ok(!expired.ownWeapons.classList.loaded&&!expired.ownWeapons.classList.ready)
  assert.match(expired.orderTrack.textContent,/Order cancelled · Round retained/)
  until(s.time+8)
  assert.ok(panel(s).orderTrack.hidden)
  assert.equal(b.ammo,6)
  assert.ok(!b.vlsSpent)
})

for(const [kind,label] of [['single','Single torpedo'],['heavy','Heavy torpedo'],['vls','VLS']]){
  test(kind+' announces launch once, only after accepting the order',()=>{
    const s=startCareerPatrol('raider'),b=s.battle
    const advance=()=>{step(s);respond(s)}
    assert.ok(order(s,'survey','Sonar'))
    while(s.time<12)advance()
    b.selected='C05'
    assert.ok(order(s,'prepare',kind))
    assert.equal(order(s,'fire'),false)
    while(s.time<b.prepared.readyAt)advance()
    const cancelled=structuredClone(s)
    assert.ok(order(cancelled,'prepare','cancel'))
    assert.equal(order(cancelled,'fire'),false)
    assert.ok(!cancelled.log.some(line=>line.includes(' launched')))
    assert.ok(!b.weapon)
    assert.ok(!s.log.some(line=>line.includes(' launched')))
    assert.ok(order(s,'fire'))
    assert.equal(b.weapon.start,s.time)
    assert.equal(b.cue,'departure')
    const ui=panel(s)
    assert.ok(ui.weaponWindow.hidden)
    const running=label+(kind==='vls'?' in flight':' in water')
    assert.equal(ui.tubeNote.textContent,running+' · Resume time for report')
    assert.equal(panel(s,false,undefined,false).tubeNote.textContent,running)
    assert.equal(ui.fire.textContent,'Report in 00:'+(kind==='vls'?24:36))
    assert.equal(ui.ownWeapons.lastElementChild.textContent,kind==='vls'?'In flight':'In water')
    assert.ok(ui.ownWeapons.classList.ordering&&!ui.ownWeapons.classList.ready)
    assert.equal(ui.ownWeapons.lastElementChild.getAttribute('data-round'),label)
    assert.equal(ui.ownWeapons.lastElementChild.getAttribute('data-detail'),'Target · Kelda')
    assert.equal(order(s,'fire'),false)
    assert.deepEqual(s.log.filter(line=>line.includes(' launched')),[label+' launched · Kelda.'])
    assert.equal(b.report,s.log[0])
    assert.equal(s.logTimes[0],s.time)
    assert.ok(!b.weapon.hit)
  })
}

function preparedPatrol(kind,choose=false){
  const s=startCareerPatrol('raider'),b=s.battle,inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  function until(t){while(s.time<t){step(s);respond(s)}}
  if(choose)issue('chooseRound',kind)
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare',kind)
  return {s,b,inputs,issue,until}
}

for(const [kind,label] of [['single','Single torpedo'],['heavy','Heavy torpedo'],['vls','VLS']]){
  test(label+' keeps the launched round but hides a stale target until Sonar reports',()=>{
    const {s,b,issue,until}=preparedPatrol(kind)
    until(191)
    issue('fire')
    issue('survey','Sonar')
    issue('select','P8')
    const due=b.pending,ammo=b.ammo
    for(const t of [191,192,202,203,due-1]){
      until(t)
      const ui=panel(s),slot=ui.ownWeapons.lastElementChild
      const expired=t>=192&&t<203
      assert.equal(slot.getAttribute('data-detail'),expired?'Track expired':'Target · Kelda')
      assert.equal(slot.getAttribute('data-round'),label)
      assert.equal(ui.ownWeapons.getAttribute('aria-label').includes('Kelda'),!expired)
      assert.match(ui.contactToggle.getAttribute('aria-label'),/Royal Viking Star/)
      assert.ok(ui.fire.disabled&&!ui.ownWeapons.classList.ready)
      assert.equal(b.ammo,ammo)
    }
    until(due)
    const button=panel(s).ownWeapons
    assert.ok(!button.classList.ordering)
    assert.equal(button.getAttribute('aria-label'),undefined)
    assert.equal(button.lastElementChild.getAttribute('data-round'),undefined)
  })
  test(label+' expiry is superseded even when the renewed order ends before 03:20',()=>{
    const {s,b,inputs,issue,until}=preparedPatrol(kind)
    until(180)
    issue('survey','Sonar')
    until(192)
    assert.equal(b.reportUntil.C05,372)
    const old=panel(s).orderTrack.textContent
    assert.ok(old.startsWith('Previous target · Kelda · '+label+' · Previous track expired'))
    const idle=structuredClone(s)
    while(idle.time<199){step(idle);respond(idle)}
    assert.equal(panel(idle).orderTrack.textContent,old)
    step(idle)
    assert.ok(panel(idle).orderTrack.hidden)
    issue('select','C05')
    issue('prepare','single')
    assert.ok(panel(s).orderTrack.hidden)
    until(196)
    assert.equal(panel(s).fire.disabled,false)
    issue('prepare','cancel')
    const restored=decodeBattle(encodeBattle(s,inputs),'raider')
    assert.deepEqual(restored.state,s)
    assert.deepEqual(restored.inputs,inputs)
    const entries=watchEntries(s,196,restored.review)
    assert.deepEqual(entries.lines.slice(0,6),[
      'Kelda · Single torpedo stood down by captain. Round retained.',
      'Kelda · single torpedo ready. Awaiting launch order.',
      'Preparing single torpedo · Kelda · 4 s.',
      'Sonar · Kelda reported',
      'Kelda · '+label+' cancelled · report expired. Round retained.',
      'Kelda · Sonar report expired (issued 00:12)'
    ])
    for(const state of [s,restored.state]){
      for(let t=196;t<=200;t++){
        const fields=panel(state)
        assert.equal(fields.orderTrack.textContent,'Previous target · Kelda · Single torpedo stood down by captain · Round retained')
        assert.equal(fields.weaponWindow.textContent,'Track · '+(372-t)+' s left')
        assert.equal(fields.prepareSingle.disabled,false)
        assert.equal(state.battle.ammo,6)
        assert.ok(!state.battle.vlsSpent&&!state.battle.career.heavySpent&&!state.battle.committed)
        step(state)
        respond(state)
      }
      assert.ok(order(state,'prepare','single'))
      assert.ok(panel(state).orderTrack.hidden)
    }
  })
}

for(const [kind,label] of [['single','Single torpedo'],['heavy','Heavy torpedo'],['vls','VLS']]){
  test(label+' stand-down stays above readiness across both live log boundaries',()=>{
    const {s,b,inputs,issue,until}=preparedPatrol(kind)
    until(b.prepared.readyAt)
    const ready=s.log[0],time=s.time
    assert.match(ready,/ready\. Awaiting launch order/)
    const launched=structuredClone(s)
    assert.ok(order(launched,'fire'))
    assert.equal(order(launched,'fire'),false)
    const fired=watchEntries(launched,time,[]).lines
    assert.equal(fired.filter(line=>line.includes(' launched')).length,1)
    assert.ok(!fired.some(line=>line.includes('stood down')))
    issue('select','P8')
    issue('prepare','cancel')
    assert.equal(order(s,'fire'),false)
    const end='Kelda · '+label+' stood down by captain. Round retained.'
    until(s.time+1)
    // Hold the clock here so traffic reports cannot skip the one-row boundary.
    for(let i=0;i<=32;i++){
      if(i===0||i>=31){
        assert.equal(s.log.includes(ready),i<31)
        assert.equal(s.log.includes(end),i<32)
        const {state,review}=decodeBattle(encodeBattle(s,inputs),'raider')
        const {lines,times}=watchEntries(state,state.time,review)
        assert.deepEqual(lines.filter((_,j)=>times[j]===time),[end,ready])
        assert.ok(!lines.some(line=>line.includes(' launched')))
      }
      if(i<32)issue('selectExit')
    }
    issue('select','C05')
    for(let i=0;i<2;i++){
      issue('prepare',kind)
      issue('prepare','cancel')
    }
    const replay=decodeBattle(encodeBattle(s,inputs),'raider')
    const {times,lines}=watchEntries(replay.state,s.time,replay.review)
    assert.deepEqual(times.filter((_,i)=>lines[i]===end),[s.time,s.time,time])
  })
}

test('Weapons shows a live deadline only for an identified target that has not sunk',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  order(s,'survey','Sonar')
  while(s.time<12){step(s);respond(s)}
  b.selected='C05'
  const initial=panel(s)
  assert.equal(initial.weaponWindow.textContent,'Track · 180 s left')
  assert.equal(initial.prepareSingle.textContent,'Prepare Single\n4 s prep\nDamage on hit')
  assert.equal(initial.prepareHeavy.textContent,'Prepare Heavy\n24 s prep\nSink on hit')
  assert.equal(initial.prepareVls.textContent,'Prepare VLS\n8 s prep · 1 left · Damage on hit')
  b.selected='P8'
  assert.ok(panel(s).weaponWindow.hidden)
  b.selected='C05'
  const kelda=s.contacts.find(v=>v.id==='C05')
  kelda.loss=2
  assert.ok(panel(s).weaponWindow.hidden)
  kelda.loss=0
  delete b.seen164.C05
  assert.ok(panel(s).weaponWindow.hidden)
})

test('lens exit advice uses the binding and yields to existing VLS restrictions',()=>{
  const {s,b,until}=preparedPatrol('vls')
  until(b.prepared.readyAt)
  assert.equal(panel(s,true,'X').tubeNote.textContent,'VLS loaded · Leave lens [X] to launch in Weapons')
  assert.ok(order(s,'prepare','cancel'))
  const lens=()=>panel(s,true,'X').prepareVls.textContent
  assert.equal(lens(),'Leave lens for VLS [X]')
  b.vlsSpent=true
  assert.equal(lens(),'VLS spent')
  b.vlsSpent=false
  b.reportUntil.C05=s.time+8
  assert.match(lens(),/Need >8\ss/)
  b.reportUntil.C05=s.time+30
  s.contacts.find(v=>v.id==='C05').kind='sub'
  assert.equal(lens(),'VLS · Surface only')
})

for(const [kind,label,at] of [['vls','VLS',184],['single','Single',188],['heavy','Heavy',180]]){
  for(const update of [false,true])test(label+' after Stand down matches preparation availability with update '+update,()=>{
    const {s,b,inputs,issue,until}=preparedPatrol(kind,true)
    until(40)
    issue('prepare','cancel')
    until(47)
    assert.match(panel(s).orderTrack.textContent,/stood down/i)
    until(48)
    assert.ok(panel(s).orderTrack.hidden)
    until(179)
    if(update)issue('updateContact','C05')
    if(!update&&kind!=='heavy'){
      until(at-1)
      assert.match(panel(s).tubeNote.textContent,/^Prepare /)
    }else if(!update)assert.match(panel(s).tubeNote.textContent,/Use Contacts to update/)
    until(at)
    const restored=decodeBattle(encodeBattle(s,inputs),'raider')
    assert.deepEqual(restored.state,s)
    assert.equal(b.choice,kind)
    assert.equal(b.prepared,undefined)
    assert.equal(b.ammo,6)
    assert.ok(!b.vlsSpent&&!b.career.heavySpent)
    assert.ok(watchEntries(s,at,restored.review).lines.includes('Kelda · '+(kind==='vls'?label:label+' torpedo')+' stood down by captain. Round retained.'))
    for(const state of [s,restored.state])for(const key of [null,'F','X']){
      const ui=panel(state,!!key,key)
      assert.equal(ui.orderTrack.textContent,update?'Updating Kelda · '+(191-at)+' s':'')
      const lensOnly=key&&kind==='vls'
      const button=ui['prepare'+(kind==='vls'?'Vls':label)]
      assert.ok(button.textContent.startsWith(button.disabled?'◆ ':'Prepare '+label))
      assert.equal(button.disabled,!update||!!lensOnly)
      if(!update){
        assert.match(button.textContent,/Need >\d+\u00a0s$/)
        assert.equal(ui.tubeNote.textContent,kind==='single'?'Track too short · Request a new report after expiry in Contacts':label+' · Track too short')
      }else if(lensOnly)assert.equal(ui.tubeNote.textContent,'VLS selected · Leave lens ['+key+'] to prepare in Weapons')
      else assert.ok(ui.tubeNote.textContent.startsWith('Prepare '+label+' · '))
    }
    if(update){
      issue('prepare',kind)
      until(b.prepared.readyAt)
      assert.equal(panel(s).fire.disabled,false)
    }
  })
}

test('the Stand down receipt takes priority over an update and inspection never transfers it',()=>{
  const {s,issue,until}=preparedPatrol('vls',true)
  until(40)
  issue('prepare','cancel')
  issue('updateContact','C05')
  until(47)
  assert.match(panel(s).orderTrack.textContent,/stood down by captain/)
  until(48)
  assert.equal(panel(s).orderTrack.textContent,'Updating Kelda · 4 s')
  issue('select','P8')
  assert.ok(panel(s).orderTrack.hidden)
  issue('select','C05')
  until(52)
  assert.ok(panel(s).orderTrack.hidden)
  assert.equal(panel(s).weaponWindow.textContent,'Track · 180 s left')
})

for(const update of [false,true])test('contact first with four seconds left, renewal '+update,()=>{
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  const until=t=>{while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  record(inputs,s,'survey','Sonar')
  until(12)
  s.battle.selected='C05'
  record(inputs,s,'select','C05')
  until(179)
  if(update){
    assert.ok(order(s,'updateContact','C05'))
    record(inputs,s,'updateContact','C05')
  }
  until(187)
  assert.ok(!panel(s).prepareSingle.disabled)
  until(188)
  const restored=decodeBattle(encodeBattle(s,inputs),'raider').state
  assert.deepEqual(restored,s)
  for(const state of [s,restored])for(const lens of [false,true]){
    const ui=panel(state,lens)
    assert.equal(ui.prepareSingle.disabled,!update)
    assert.equal(ui.prepareHeavy.disabled,!update)
    assert.equal(ui.prepareVls.disabled,!update||lens)
    assert.equal(ui.orderTrack.textContent,update?'Updating Kelda · 3 s':'')
    if(!update)assert.equal(ui.tubeNote.textContent,'Track too short · Request a new report after expiry in Contacts')
    assert.ok(!state.battle.choice&&!state.battle.prepared)
  }
  until(192)
  assert.equal(s.battle.selected,update?'C05':null)
  for(const lens of [false,true]){
    const ui=panel(s,lens)
    assert.ok(ui.orderTrack.hidden)
    assert.equal(ui.weaponTarget.textContent,update?'Selected · Kelda':'No contact selected')
    assert.equal(ui.weaponWindow.hidden,!update)
    assert.equal(ui.weaponWindow.textContent,update?'Track · 179 s left':'')
  }
  if(!update){
    assert.ok(order(s,'survey','Sonar'))
    until(204)
    assert.equal(s.battle.reportUntil.C05,384)
    for(const lens of [false,true]){
      const ui=panel(s,lens)
      assert.equal(ui.weaponTarget.textContent,'No contact selected')
      assert.ok(ui.weaponWindow.hidden&&ui.orderTrack.hidden)
    }
    assert.equal(s.battle.selected,null)
    assert.ok(!s.battle.prepared)
  }
})

test('Petrel cannot take VLS and the final alternative disappears at four seconds',()=>{
  const s=startCareerPatrol('wolf')
  assert.ok(order(s,'chooseRound','vls'))
  for(let t=0;t<48;t+=12){
    assert.ok(order(s,'survey','Sonar'))
    while(s.time<t+12){step(s);respond(s)}
  }
  s.battle.selected='C04'
  while(s.time<223){step(s);respond(s)}
  assert.match(panel(s).tubeNote.textContent,/Prepare another round/)
  assert.ok(!panel(s).prepareSingle.disabled)
  step(s);respond(s)
  const ui=panel(s,true)
  assert.ok(ui.prepareSingle.disabled&&ui.prepareHeavy.disabled&&ui.prepareVls.disabled)
  assert.match(ui.tubeNote.textContent,/Track too short/)
  assert.ok(order(s,'survey','Sonar'))
  assert.equal(panel(s).tubeNote.textContent,'Track too short · Watch busy · 12 s')
})

test('magazine follows the public roster, including a saved VLS preference from older builds',()=>{
  const s=startCareerPatrol('wolf',true,7,false,false,false,false,['C05'])
  assert.ok(order(s,'chooseRound','vls'))
  const ui=panel(s,true)
  assert.equal(ui.prepareVls.textContent,'VLS · Only target sunk')
  assert.ok(ui.prepareVls.disabled)
  assert.equal(ui.ownWeapons.lastElementChild.textContent,'Standby')
  assert.match(ui.tubeNote.textContent,/Petrel · Torpedoes only/)
  assert.equal(s.battle.choice,'vls')
  assert.ok(!ui.prepareHeavy.disabled&&!ui.prepareSingle.disabled)
  s.battle.vlsSpent=true
  assert.equal(panel(s).prepareVls.textContent,'VLS spent')
})

test('absence from sensors is not a confirmed sinking',()=>{
  const s=startCareerPatrol('wolf')
  s.contacts=[]
  assert.ok(order(s,'chooseRound','vls'))
  s.battle.career.engagements.push({id:'C05',sunkAt:42})
  s.time=41
  assert.equal(panel(s).prepareVls.disabled,false)
  s.time=42
  assert.equal(panel(s).prepareVls.disabled,true)
  s.battle.career.engagements.push({id:'C04',sunkAt:42})
  const ui=panel(s)
  assert.ok(ui.prepareVls.disabled&&ui.prepareSingle.disabled&&ui.prepareHeavy.disabled)
  assert.match(ui.tubeNote.textContent,/No eligible targets/)
})

test('after a confirmed Heavy hit on Kelda, VLS stays aboard without a surface target',()=>{
  const {s,b,issue,until}=preparedPatrol('heavy')
  until(b.prepared.readyAt)
  issue('fire')
  until(b.pending)
  assert.ok(b.career.engagements.some(e=>e.id==='C05'&&e.sunkAt===s.time))
  issue('select',null)
  const ui=panel(s)
  assert.equal(ui.prepareVls.textContent,'VLS · No eligible target')
  assert.match(ui.tubeStatus.textContent,/5 torpedoes · 1 VLS round/)
  assert.ok(ui.prepareVls.disabled&&ui.prepareHeavy.disabled&&!ui.prepareSingle.disabled)
})

test('objective and ammunition follow the public confirmation clock, never the inspected ship',()=>{
  const s=startCareerPatrol('raider')
  s.battle.career.engagements.push({id:'C05',sunkAt:42})
  s.battle.selected='P8'
  s.time=41
  const before=panel(s)
  assert.equal(before.weaponObjective.textContent,'Objective · Sink Kelda')
  assert.equal(before.vlsLimit.textContent,' (Kelda only)')
  s.time=42
  const after=panel(s)
  assert.equal(after.weaponObjective.textContent,'Objective · Kelda sunk')
  assert.equal(after.vlsLimit.textContent,' (No eligible target)')
  assert.equal(after.tubeStatus.textContent,before.tubeStatus.textContent)
  s.battle.vlsSpent=true
  assert.equal(panel(s).vlsLimit.textContent,'')
})

for(const kind of ['single','heavy','vls'])test('Fleet track from Weapons keeps '+kind+' a preference until preparation',()=>{
  const s=startCareerPatrol('pursuit',true),b=s.battle
  const read=()=>panel(s).tubeNote.textContent
  assert.match(read(),/Fleet reported Kelda.*Select Kelda in Contacts/)
  assert.ok(order(s,'chooseRound',kind))
  const name={single:'Single',heavy:'Heavy',vls:'VLS'}[kind]
  const ui=panel(s)
  assert.match(ui.tubeNote.textContent,new RegExp('No weapon prepared.*Select Kelda in Contacts.*Prepare '+name))
  assert.equal(ui.weaponTarget.textContent,'No contact selected')
  assert.ok(ui.fire.hidden&&ui.standDown.hidden&&ui.weaponWindow.hidden)
  assert.ok(!b.selected&&!b.prepared)
  if(kind==='vls')assert.doesNotMatch(panel(s,true).tubeNote.textContent,/press Prepare/)
  b.selected='P8'
  assert.match(read(),/Protected traffic/)
  b.selected='C05'
  assert.match(read(),new RegExp('Prepare '+name))
  assert.ok(!b.prepared)
  b.selected=null
  b.reportUntil.C05={single:4,heavy:24,vls:8}[kind]
  assert.match(read(),new RegExp('too short for '+name))
  assert.doesNotMatch(read(),/press Prepare/)
  b.reportUntil.C05=0
  assert.doesNotMatch(read(),/Fleet|Kelda/)
  b.reportUntil.C05=180
  delete b.seen164.C05
  assert.doesNotMatch(read(),/Fleet|Kelda/)
})

for(const [kind,cost] of [
  ['single','Launch uses 1 torpedo'],
  ['heavy','Launch uses 1 torpedo + the Heavy upgrade'],
  ['vls','Launch uses 1 VLS round']
])test(kind+' stock is spent only by an accepted launch',()=>{
  const s=startCareerPatrol('pursuit',true),b=s.battle
  const stock=()=>[b.ammo,!!b.career.heavySpent,!!b.vlsSpent]
  const effect=' · A hit would '+(kind==='heavy'?'sink Kelda':'leave Kelda damaged and afloat')
  const initial=stock()
  assert.ok(order(s,'chooseRound',kind))
  assert.ok(panel(s).launchCost.textContent.includes(cost))
  if(kind==='heavy')assert.match(panel(s).launchCost.textContent,/Once across both patrols/)
  b.selected='C05'
  assert.ok(panel(s).tubeNote.textContent.includes(cost))
  if(kind==='heavy')assert.match(panel(s).tubeNote.textContent,/Once across both patrols/)
  for(let attempt=0;attempt<2;attempt++){
    assert.ok(order(s,'prepare',kind))
    assert.equal(panel(s).launchCost.textContent,cost+effect)
    assert.ok(!order(s,'fire'))
    while(s.time<b.prepared.readyAt){step(s);respond(s)}
    assert.equal(panel(s).launchCost.textContent,cost+effect)
    assert.match(panel(s).tubeNote.textContent,/Launch keeps time paused$/)
    assert.doesNotMatch(panel(s,false,undefined,false).tubeNote.textContent,/paused/)
    b.selected='P8'
    assert.doesNotMatch(panel(s).tubeNote.textContent,/Launch keeps/)
    b.selected='C05'
    assert.deepEqual(stock(),initial)
    if(!attempt){
      assert.ok(order(s,'prepare','cancel'))
      assert.ok(panel(s).launchCost.hidden)
      assert.deepEqual(stock(),initial)
    }
  }
  assert.ok(order(s,'fire'))
  assert.ok(!order(s,'fire'))
  assert.deepEqual(stock(),[kind==='vls'?6:5,kind==='heavy',kind==='vls'])
  assert.ok(panel(s).launchCost.hidden)
  assert.equal(panel(s).launchCost.textContent,'')
})

test('Contacts cannot name an unreported selection or retain an expired one',()=>{
  const {s,b,until}=preparedPatrol('single')
  const fields=panel(s)
  assert.equal(fields.contactToggle.lastElementChild.textContent,'Kelda')
  b.selected='C06'
  assert.equal(panel(s).contactToggle.lastElementChild.textContent,'')
  b.selected='C05'
  until(b.reportUntil.C05)
  updateLaunch(s,id=>fields[id],id=>fields[id],true,false)
  assert.equal(fields.contactToggle.lastElementChild.textContent,'')
  assert.ok(!fields.contactToggle.classList.inspecting)
  assert.equal(fields.contactToggle.getAttribute('aria-label'),undefined)
})

test('the shared fire control drops an old launch cost when leaving wartime patrols',()=>{
  const {s,b,until}=preparedPatrol('heavy')
  until(b.prepared.readyAt)
  const fields=panel(s)
  assert.equal(fields.fire.getAttribute('aria-describedby'),'tubeNote launchCost')
  assert.match(fields.launchCost.textContent,/Heavy upgrade/)
  updateLaunch({},id=>fields[id],id=>fields[id],true,false)
  assert.equal(fields.contactToggle.lastElementChild.textContent,'')
  assert.equal(fields.contactToggle.getAttribute('aria-label'),undefined)
  assert.equal(fields.ownWeapons.getAttribute('aria-label'),undefined)
  assert.equal(fields.ownWeapons.lastElementChild.getAttribute('data-detail'),undefined)
  assert.equal(fields.launchCost.textContent,'')
  assert.equal(fields.fire.getAttribute('aria-describedby'),'launchCost')
})

test('VLS inventory counts rounds and only offers port service before the last patrol',()=>{
  for(const second of [false,true]){
    const s=startCareerPatrol(second?'pursuit':'raider',second)
    assert.ok(order(s,'chooseRound','vls'))
    const ui=panel(s)
    assert.equal(ui.tubeStatus.textContent,'6 torpedoes · 1 VLS round')
    const policy=second?/Final patrol · No reload/:/Port reload · 2 h/
    assert.match(ui.launchCost.textContent,policy)
    assert.match(ui.prepareVls.title,policy)
    s.battle.selected='C05'
    if(!second){
      order(s,'survey','Sonar')
      for(let i=0;i<12;i++){step(s);respond(s)}
    }
    assert.match(panel(s).tubeNote.textContent,policy)
    assert.ok(order(s,'prepare','vls'))
    while(s.time<s.battle.prepared.readyAt){step(s);respond(s)}
    assert.equal(panel(s).tubeStatus.textContent,ui.tubeStatus.textContent)
    assert.ok(order(s,'fire'))
    assert.equal(panel(s).tubeStatus.textContent,'6 torpedoes · 0 VLS rounds')
  }
})

test('Only a live ordered track can supply the hit preview while inspecting Traffic',()=>{
  const {s,b,issue}=preparedPatrol('single')
  issue('select','P8')
  const read=()=>panel(s).launchCost.textContent
  assert.equal(read(),'Launch uses 1 torpedo · A hit would leave Kelda damaged and afloat')
  b.reportUntil.C05=s.time
  assert.equal(read(),'Launch uses 1 torpedo')
  b.reportUntil.C05++
  delete b.seen164.C05
  assert.equal(read(),'Launch uses 1 torpedo')
  b.career.war=false
  assert.equal(read(),'')
})

for(const kind of ['single','heavy','vls'])test(kind+' follow-up agrees with the reported hit',()=>{
  const {s,b,issue,until}=preparedPatrol('single')
  until(b.prepared.readyAt)
  issue('fire')
  until(b.pending)
  const kelda=s.contacts.find(v=>v.id==='C05')
  assert.equal(kelda.loss,1)
  assert.match(panel(s).tubeNote.textContent,/One more hit/)
  issue('prepare',kind)
  assert.match(panel(s).launchCost.textContent,/A hit would sink Kelda$/)
  until(b.prepared.readyAt)
  issue('fire')
  assert.equal(panel(s).launchCost.textContent,'')
  until(b.pending)
  assert.equal(kelda.loss,2)
})

test('Withdrawal preserves the selected ship’s reported damage and a later sinking',()=>{
  const {s,b,issue,until}=preparedPatrol('single')
  until(36)
  issue('fire')
  until(133)
  issue('survey','Sonar')
  issue('prepare','single')
  until(137)
  issue('fire')
  until(143)
  issue('patch')
  respond(s)
  until(144)
  issue('breakOff')
  until(172)
  assert.ok(panel(s).ownWeapons.classList.ordering)
  assert.equal(panel(s).ownWeapons.lastElementChild.textContent,'Hold fire')
  assert.equal(panel(s).ownWeapons.lastElementChild.getAttribute('data-round'),undefined)
  assert.match(panel(s).tubeNote.textContent,/in water.*Launches locked until port/)
  assert.equal(panel(s).ownWeapons.getAttribute('aria-label'),'Weapons · Hold fire · Launches locked until port')
  until(173)
  const note=()=>panel(s).tubeNote.textContent
  assert.equal(note(),'Confirmed sunk · 02:53 · Launches locked until port')
  assert.equal(b.patch.finished,173)
  for(const id of ['P8','C06',null]){
    b.selected=id
    assert.equal(panel(s).ownWeapons.lastElementChild.textContent,'Hold fire')
    assert.equal(note(),'Sable · Launches locked until port')
  }
  b.selected='C05'
  delete b.seen164.C05
  assert.equal(note(),'Sable · Launches locked until port')
})

test('Withdrawal shows damage only after a public hit and keeps launch disabled',()=>{
  const {s,issue,until}=preparedPatrol('single')
  until(16)
  issue('fire')
  until(52)
  issue('breakOff')
  const ui=panel(s)
  assert.equal(ui.tubeNote.textContent,'Kelda damaged at 00:52 · Launches locked until port')
  until(53)
  assert.equal(panel(s).tubeNote.textContent,ui.tubeNote.textContent)
  issue('select','C06')
  assert.equal(panel(s).tubeNote.textContent,'Sable · Launches locked until port')
  assert.ok(ui.fire.disabled)
})

for(const kind of ['single','heavy','vls'])test(kind+' advertises the launch camera only for a permitted order',()=>{
  const {s,b,until}=preparedPatrol(kind)
  const read=(view,paused=true,lens=false)=>panel(s,lens,'F',paused,view)
  const prediction=/Camera follows|Chart stays open|View stays put|Lens stays open|Helicopter view stays/
  assert.doesNotMatch(read('follow').tubeNote.textContent,prediction)
  until(b.prepared.readyAt)
  for(const paused of [true,false]){
    const auto=read('follow',paused)
    assert.match(auto.tubeNote.textContent,kind==='vls'?/Camera follows missile/:/Camera follows torpedo/)
    assert.equal(auto.tubeNote.textContent.includes('Launch keeps time paused'),paused)
    assert.equal(auto.fire.getAttribute('aria-describedby'),'tubeNote launchCost')
    assert.match(read('chart',paused).tubeNote.textContent,/Chart stays open/)
    assert.match(read('keep',paused).tubeNote.textContent,/View stays put/)
    assert.match(read('flight',paused).tubeNote.textContent,/Helicopter view stays/)
    const lens=read('keep',paused,true)
    if(kind!=='vls')assert.match(lens.tubeNote.textContent,/Lens stays open/)
    assert.equal(lens.fire.disabled,kind==='vls')
    assert.equal(prediction.test(lens.tubeNote.textContent),kind!=='vls')
  }
  b.selected='P8'
  assert.doesNotMatch(read('follow').tubeNote.textContent,prediction)
  b.selected='C05'
  assert.ok(order(s,'fire'))
  assert.doesNotMatch(read('follow').tubeNote.textContent,prediction)
})

for(const update of [false,true])test('Wolf · track retention alongside Single, update '+update,()=>{
  const s=startCareerPatrol('wolf'),b=s.battle
  const until=t=>{while(s.time<t){step(s);respond(s)}}
  const orders=()=>battleAdvice(s).lines.join(' ')
  for(const t of [12,24,36,48]){
    assert.ok(order(s,'survey','Sonar'))
    until(t)
  }
  assert.match(orders(),/Select Petrel in Contacts/)
  b.selected='C05'
  assert.match(orders(),/Kelda · Track · 144 s left · Prepare/)
  until(189)
  assert.match(orders(),/Kelda · Track · 3 s left · Track too short/)
  b.selected=null
  assert.match(orders(),/Petrel · Track · 39 s left · Select Petrel/)
  assert.equal(b.selected,null)
  b.selected='C04'
  until(203)
  assert.doesNotMatch(orders(),/alongside/)
  until(204)
  assert.match(orders(),/alongside/)
  until(215)
  const note=panel(s).tubeNote.textContent
  assert.match(note,/update Petrel now .*12 s.*alongside/)
  assert.ok(orders().includes(note))
  assert.ok(order(s,'prepare','single'))
  if(update)assert.ok(order(s,'updateContact','C04'))
  until(216)
  assert.ok(panel(s).updateContact.disabled)
  assert.doesNotMatch(orders(),/alongside/)
  until(219)
  assert.ok(order(s,'fire'))
  assert.equal(b.pending,255)
  until(228)
  assert.equal(b.reportUntil.C04,update?407:undefined)
  until(255)
  assert.equal(s.contacts.find(v=>v.id==='C04').loss,1)
})

for(const outcome of ['sunk','under repair','available'])test('VLS eligibility with Petrel selected and Tern reported · '+outcome,()=>{
  const repair=outcome==='under repair'
  const s=startCareerPatrol('wolf',true,7,false,false,false,false,outcome==='sunk'?['C05']:[],false,true,
    repair?{repairs:['C05'],delay:0,ammo:5,stock:[3,2,1],card:0}:undefined)
  const b=s.battle
  for(const id of ['C04','C06']){
    b.seen164[id]=true
    b.reportUntil??={}
    b.reportUntil[id]=180
  }
  b.selected='C04'
  const ui=panel(s)
  const rule=outcome==='available'?'Kelda only':'Kelda '+outcome
  assert.equal(ui.vlsLimit.textContent,' ('+rule+')')
  assert.ok(ui.prepareVls.disabled&&!ui.prepareSingle.disabled)
  assert.equal(ui.prepareVls.textContent,'VLS · '+(outcome==='available'?rule:'Only target '+outcome))
  assert.equal(ui.prepareVls.title,ui.prepareVls.textContent)
  assert.equal(panel(s,true).prepareVls.textContent,ui.prepareVls.textContent)
  b.selected='C06'
  assert.equal(panel(s).vlsLimit.textContent,ui.vlsLimit.textContent)
  assert.ok(panel(s).prepareVls.disabled)
  b.selected=null
  assert.equal(panel(s).prepareVls.disabled,outcome!=='available')
})

test('preparation compares remaining hits, crew time and manual launch without issuing an order',()=>{
  const s=startCareerPatrol('pursuit',true),b=s.battle
  assert.doesNotMatch(panel(s).prepareSingle.textContent,/on hit/)
  b.selected='C05'
  const read=()=>panel(s).tubeNote.textContent
  assert.match(read(),/Two hits with Single sink Kelda. VLS can replace one.*Prep waits for resume. Launch manually/)
  assert.doesNotMatch(panel(s,false,'F',false).tubeNote.textContent,/resume/)
  assert.doesNotMatch(panel(s,true).prepareVls.textContent,/on hit/)
  b.ammo=1
  assert.match(read(),/One Single hit plus one VLS hit sinks Kelda/)
  b.vlsSpent=true
  assert.match(read(),/last Single leaves Kelda afloat.*Heavy spends/)
  b.career.heavySpent=true
  assert.doesNotMatch(read(),/Heavy|Two hits/)
  b.vlsSpent=false
  b.ammo=0
  assert.match(read(),/One VLS hit leaves Kelda afloat/)
  assert.doesNotMatch(panel(s).prepareSingle.textContent,/on hit/)
  assert.match(panel(s).prepareVls.textContent,/Damage on hit/)
  b.reportUntil.C05=s.time+8
  assert.doesNotMatch(panel(s).prepareVls.textContent,/on hit/)
  assert.match(read(),/Track too short/)
  assert.equal(b.prepared,undefined)
})

test('Traffic uses the Contacts identity in Weapons without granting an order',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  b.selected='P8'
  for(const publicName of [true,false]){
    if(!publicName){
      b.reports166=false
      b.c.transit=false
    }
    const ui=panel(s)
    assert.equal(ui.weaponTarget.textContent,'Inspecting · '+(publicName?'Royal Viking Star':'Traffic'))
    assert.equal(ui.contactToggle.lastElementChild.getAttribute('data-detail'),publicName?'Royal Viking Star':undefined)
    assert.equal(ui.tubeNote.textContent,'Protected traffic · Hold fire')
    assert.ok(ui.fire.hidden&&ui.fire.disabled)
    assert.ok(ui.prepareVls.hidden&&ui.prepareSingle.hidden&&ui.prepareHeavy.hidden)
  }
})
