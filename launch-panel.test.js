import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {preparedSummary,updateLaunch} from './launch-panel.js'

function panel(s){
  const fields={}
  function get(id){
    return fields[id]??={lastElementChild:{},classList:{toggle(key,value){this[key]=value}},
      setAttribute(){},removeAttribute(){}}
  }
  const before=structuredClone(s)
  updateLaunch(s,get,get,true,false)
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
  until(b.prepared.readyAt)
  assert.equal(preparedSummary(s),round+' · Target Kelda · Loaded · Reselect to launch')
  const loaded=panel(s)
  assert.ok(loaded.ownWeapons.classList.ordering&&!loaded.ownWeapons.classList.ready)
  assert.equal(loaded.ownWeapons.lastElementChild.textContent,'Loaded · Kelda')
  assert.ok(loaded.fire.hidden&&loaded.fire.disabled&&!loaded.preparedContact.hidden)
  assert.match(loaded.tubeNote.textContent,/loaded · Reselect to enable launch/)
  assert.ok(loaded.tubeMeter.hidden&&loaded.orderTrack.hidden)
  const urgent=structuredClone(s)
  urgent.battle.reportUntil.C05=s.time+13
  assert.match(panel(urgent).orderTrack.textContent,/Select Kelda, then choose Update in Contacts now · 12 s · Order cancels in 13 s/)
  urgent.battle.selected='C05'
  assert.match(panel(urgent).orderTrack.textContent,/To wait longer, choose Update in Contacts now/)
  urgent.battle.incoming={phase:'confirmed',evaded:s.time,resume:s.time+14}
  assert.doesNotMatch(panel(urgent).orderTrack.textContent,/To wait longer/)
  urgent.battle.incoming=null
  urgent.battle.selected='P8'
  urgent.battle.observation={station:'Sonar',until:s.time+4}
  assert.match(panel(urgent).orderTrack.textContent,/Watch busy · 4 s/)
  urgent.battle.observation={station:'Track',id:'C05',until:s.time+12}
  assert.match(panel(urgent).orderTrack.textContent,/Updating Kelda · 12 s · Track expires in 13 s/)
  urgent.battle.observation=null
  urgent.battle.reportUntil.C05--
  assert.match(panel(urgent).orderTrack.textContent,/Too late to update · Order cancels in 12 s/)
  assert.equal(order(s,'fire'),false)
  b.selected='C05'
  assert.equal(preparedSummary(s),round+' · Target Kelda · Ready to launch')
  const ready=panel(s)
  assert.ok(ready.ownWeapons.classList.ordering&&ready.ownWeapons.classList.ready)
  assert.equal(ready.ownWeapons.lastElementChild.textContent,'Ready · Kelda')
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
    assert.equal(ui.ownWeapons.lastElementChild.textContent,'Hold · 11s')
    assert.ok(ui.fire.disabled&&!ui.ownWeapons.classList.loaded&&!ui.ownWeapons.classList.ready)
  }
  held.battle.incoming.phase='miss'
  held.battle.reportUntil.C05=s.time+11
  assert.match(preparedSummary(held),/Track expires in 11 s/)
  const note=panel(held).tubeNote.textContent
  assert.match(note,/Evade launch hold/)
  assert.match(panel(held).orderTrack.textContent,/Order cancels in 11 s/)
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
    assert.equal(ui.tubeNote.textContent,label+(kind==='vls'?' in flight':' in water'))
    assert.equal(ui.fire.textContent,'Report in 00:'+(kind==='vls'?24:36))
    assert.equal(ui.ownWeapons.lastElementChild.textContent,kind==='vls'?'In flight':'In water')
    assert.equal(order(s,'fire'),false)
    assert.deepEqual(s.log.filter(line=>line.includes(' launched')),[label+' launched · Kelda. Sink Kelda within 90 s to prevent a counterstrike.'])
    assert.equal(b.report,s.log[0])
    assert.equal(s.logTimes[0],s.time)
    assert.ok(!b.weapon.hit)
  })
}
